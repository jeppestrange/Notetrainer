{
// The clef shapes come from the Bravura typeface (SIL Open Font License).
const $=i=>document.getElementById(i), N=['C','D','E','F','G','A','B'], SEMI=[0,2,4,5,7,9,11];
// low = note name on the bottom line; line = the line the clef sits on; step 0 = bottom line
const CLEFS={
  treble:{name:'G‑nøgle',low:2,oct:5,line:2,min:-2,max:9,d:'M376 415C374 427 376 428 382 434C490 535 572 662 572 815C572 902 548 988 507 1048C492 1070 466 1098 455 1098C441 1098 410 1072 390 1050C316 968 292 843 292 739C292 681 299 616 306 575C308 563 309 561 297 551C153 432 0 289 0 87C0 -87 119 -252 364 -252C387 -252 413 -250 433 -246C444 -244 446 -243 448 -255C460 -322 475 -409 475 -456C475 -604 375 -622 316 -622C262 -622 236 -606 236 -593C236 -586 245 -583 268 -576C299 -567 335 -540 335 -482C335 -427 300 -380 239 -380C172 -380 132 -433 132 -495C132 -560 171 -658 322 -658C389 -658 519 -628 519 -458C519 -401 501 -306 490 -244C488 -232 489 -233 503 -227C604 -187 671 -102 671 11C671 139 577 252 430 252C404 252 404 252 401 270ZM470 943C503 943 530 916 530 861C530 750 435 660 356 591C349 585 345 586 343 599C339 625 337 659 337 691C337 847 409 943 470 943ZM361 262C364 243 364 244 346 238C258 208 201 129 201 44C201 -46 248 -110 316 -133C324 -136 336 -139 343 -139C351 -139 355 -134 355 -128C355 -121 347 -118 340 -115C298 -97 268 -54 268 -8C268 49 307 92 368 109C384 113 386 112 388 101L438 -197C440 -208 439 -208 424 -211C408 -214 388 -216 368 -216C193 -216 80 -119 80 20C80 79 90 158 173 252C233 319 279 356 326 394C336 402 338 401 340 390ZM430 103C428 115 429 118 441 117C522 110 589 42 589 -46C589 -109 551 -160 495 -188C483 -194 481 -194 479 -182Z'},
  bass:{name:'F‑nøgle',low:4,oct:3,line:6,min:-1,max:10,d:'M252 262C78 262 0 135 0 39C0 -41 42 -110 123 -110C186 -110 229 -66 229 -4C229 60 182 100 133 100C106 100 96 93 83 93C70 93 67 101 67 111C67 151 127 224 229 224C335 224 381 120 381 -37C381 -316 243 -472 10 -605C1 -610 -5 -615 -5 -623C-5 -629 -1 -635 8 -635C13 -635 19 -633 25 -630C271 -510 531 -332 531 -28C531 146 425 262 252 262ZM629 180C598 180 574 156 574 125C574 94 598 70 629 70C660 70 684 94 684 125C684 156 660 180 629 180ZM630 -71C599 -71 576 -94 576 -125C576 -156 599 -179 630 -179C661 -179 684 -156 684 -125C684 -94 661 -71 630 -71Z'}
};
const ORD=['den nederste','den anden','den midterste','den fjerde','den øverste'], ROOM=['det nederste','det andet','det tredje','det øverste'];
const nameOf=q=>N[(CLEFS[q.clef].low+q.step+7)%7];
const place=s=>s==-2?'på hjælpelinjen under nodelinjerne':s==-1?'lige under nodelinjerne':s==9?'lige over nodelinjerne':s==10?'på hjælpelinjen over nodelinjerne':s%2?`i ${ROOM[(s-1)/2]} mellemrum`:`på ${ORD[s/2]} linje`;
let shown=0, first=true, mode='menu', q=null, locked=false, timer=0;

const say=(t,c='')=>{$('msg').textContent=t;$('msg').className='msg '+c};
const clear=()=>document.querySelectorAll('#keys button').forEach(b=>b.classList.remove('yes','no'));
const midiOf=q=>{const c=CLEFS[q.clef],i=c.low+q.step;return 12*(c.oct+Math.floor(i/7))+SEMI[(i+7)%7]}; // middle C = 60
const key=m=>document.querySelector(`#keys [data-m="${m}"]`); // by MIDI number
const light=(m,ok)=>{const k=key(m);if(k)k.classList.add(ok?'yes':'no')};

function draw(){
  const both=radio('clef')=='both', h=q.clef=='treble'?'R':'L', hands=both?['R','L']:[h], S=both?18:26, x1=both?2*S:2, main=document.querySelector('main'), wideRoom=main.clientWidth-(railed.matches?80:0);
  // The staff takes the height that is left, times the chosen size. On a narrow page it gets shorter lines to make room for bigger notes.
  const room=Math.min(330,Math.max(innerHeight<500?70:130,main.clientHeight-(innerHeight<500?16:28)-document.querySelector('#single .tools').offsetHeight-$('msg').offsetHeight))*sized(), tall=rowH(S,both);
  const W=Math.round(Math.max(330,Math.min(620,wideRoom/room*tall)));
  $('staff').style.height=Math.min(room,Math.max(60,(wideRoom-34)/W*tall))+'px';
  $('staff').setAttribute('viewBox',`0 0 ${W} ${tall}`);
  $('staff').innerHTML=staves(hands,S,x1,W-2,0)+rule(W-2,btm(hands[0],S,both)-4*S,W-2,btm(hands[hands.length-1],S,both),2)
    +(q.from==null?'':`<g class="from">${noteSvg({h,d:q.from,u:2,st:''},W*.4,btm(h,S,both),S)}</g>`)
    +`<g class="n">${noteSvg({h,d:staffOf(h).bottom+q.step,u:2,st:''},draw.x=W*(q.from==null?.56:.6),btm(h,S,both),S)}</g>`;
  $('staff').setAttribute('class','');
  for(const k of document.querySelectorAll('#keys .from'))k.classList.remove('from');if(q.from!=null&&key(midiD(q.from)))key(midiD(q.from)).classList.add('from');
  $('staff').setAttribute('aria-label',`${CLEFS[q.clef].name}, ${q.from==null?'':`første node ${place(q.from-staffOf(h).bottom)}, `}${q.from==null?'':'næste '}node ${place(q.step)}`);
}
// How each note went over the last 30 days: [asked, right first time, answer ms, answers timed]
function lately(){
  const o={}, from=back(30);
  for(const x of all())if(x.day>from)for(const k in x.notes){const a=o[k]=o[k]||[0,0,0,0];x.notes[k].forEach((v,i)=>a[i]+=v)}
  return o;
}
// The notes missed most, worst first, by the same limit as in Progress: under 90% right first time. Only white keys, since Single notes has no sharps or flats.
let picked=null; // the notes chosen with Practise these
function weakest(){
  if(picked)return picked;
  const o=lately();
  return Object.keys(o).filter(k=>k.length==3&&o[k][0]>=4&&o[k][1]/o[k][0]<.9).sort((a,b)=>o[a][1]/o[a][0]-o[b][1]/o[b][0]).slice(0,6);
}
// Any note can come, but the ones missed often or found slowly come up to about six times as often.
function pickNote(list,avoid){
  const o=lately(), some=list.filter(x=>x.h+x.d!=avoid), c=some.length?some:list;
  const w=c.map(x=>{if(x.by)return .5;if(growing())return 5-(learnt[x.h+x.d]||0);const a=o[x.h+x.d];return a?1+4*(a[0]-a[1])/a[0]*Math.min(1,a[0]/4)+(a[3]?Math.min(1,Math.max(0,a[2]/a[3]/1000-2)/4):0):1});
  let z=Math.random()*w.reduce((a,b)=>a+b,0), i=0;while(i<c.length-1&&(z-=w[i])>0)i++;
  return c[i];
}
const span=(a,b)=>[...Array(b-a+1)].map((_,i)=>a+i);
function choices(p=$('pool').value){
  if(p=='grow')return inPlay();
  const clef=radio('clef'), hs=clef=='both'?['R','L']:[clef=='treble'?'R':'L'];
  const full=hs.flatMap(h=>(h=='R'?span(28,39):span(17,28)).map(d=>({h,d})));
  if(p=='weak'){const k=weakest(), some=full.filter(x=>k.includes(x.h+x.d));if(!some.length)return full;
    if(picked&&some.length>2)return some;
    const off=x=>Math.min(...some.map(y=>y.h==x.h?Math.abs(y.d-x.d):99)), by=full.filter(x=>!some.includes(x)).sort((a,b)=>off(a)-off(b));
    return some.concat(by.slice(0,Math.max(0,6-some.length)).map(x=>({...x,by:1})))} // a few notes near them, so it still takes reading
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
  if(mode=='scales'){const most=sc&&sc.most||1;$('smaller').disabled=zoom==SIZES[0];$('bigger').disabled=zoom==SIZES[SIZES.length-1]||zoom>=most;$('bigger').title='Større noder';return Math.min(zoom,most)}
  const main=document.querySelector('main'), both=mode=='single'?radio('clef')=='both':mode=='sight'?P&&lines().length>1:fhands().length>1;
  const S=mode=='single'?0:mode=='sight'?(main.clientWidth<594||innerHeight<500?8:10):main.clientWidth<594?9:11;
  const top=mode=='single'?document.querySelector('#single .tools').offsetHeight+$('msg').offsetHeight:document.querySelector(`#${mode} .bar`)?.offsetHeight||0;
  const room=main.clientHeight-top-(innerHeight<500?16:28), max=Math.max(mode=='stream'?.5:1,mode=='single'?room/Math.min(330,Math.max(130,room)):room/rowH(S,both));
  $('smaller').disabled=zoom==SIZES[0];$('bigger').disabled=zoom==SIZES[SIZES.length-1]||zoom>=max;
  $('bigger').title=zoom>=max&&zoom<2.1?'Større kan noderne ikke blive her. Skjul klaveret for at få mere plads.':'Større noder';
  return Math.min(zoom,max);
}
function resize(z){
  zoom=z;
  if(mode=='scales'&&sc){demoStop();scaleMusic();if(sc.n)scaleSeen()}
  if(mode=='single'&&q)redraw();
  if(mode=='sight'&&P)engrave();
  if(mode=='stream'){
    const was={...flowStage};flowStage();
    if(F){for(const n of F.items){n.x=flowStage.line+(n.x-was.line)*flowStage.gap/was.gap;paint(n)}}
  }
}
$('gear').addEventListener('click',()=>{const on=document.body.classList.toggle('setopen');$('gear').setAttribute('aria-expanded',on);resize(zoom)});
const step=n=>{const at=sized();resize(n>0?SIZES.find(z=>z>zoom)||zoom:SIZES.filter(z=>z<at-.01).pop()||SIZES[0]);save()};

const bests=()=>store.read('nodetraener-best')||{};
/* Step by step: three notes to begin with. A note is learned after three right first tries, and there are never more than about two new ones at a time.
   The name on the keys fades as the note is learned, and comes back a little after a mistake. */
const LEARN='nodetraener-learn', SURE=3;
let learnt={};
function inPlay(){
  const c=radio('clef'), out=[];let open=0;
  const order=c=='treble'?span(28,39).map(d=>({h:'R',d})):c=='bass'?span(17,28).reverse().map(d=>({h:'L',d})):span(0,11).flatMap(i=>[{h:'R',d:28+i},{h:'L',d:28-i}]);
  for(const x of order){out.push(x);if(!((learnt[x.h+x.d]||0)>=SURE))open++;if(open>=2&&out.length>=3)break}
  return out;
}
const growing=()=>mode=='single'&&$('ask').value=='name'&&$('pool').value=='grow';
function known(){
  const c=radio('clef'), all=c=='both'?24:12, k=Object.keys(learnt).filter(x=>learnt[x]>=SURE&&(c=='both'||x[0]==(c=='treble'?'R':'L'))).length;
  return k<all?` ${k} af ${all} noder lært.`:` Alle ${all} noder er lært! Prøv dem nu i Nodestrøm, hvor de bevæger sig.`;
}
function fade(){
  const low={};if(growing())for(const x of inPlay()){const n=nameD(x.d);low[n]=Math.min(low[n]==null?SURE:low[n],learnt[x.h+x.d]||0)}
  for(const b of document.querySelectorAll('#keys b'))b.style.setProperty('--seen',[1,.6,.3,0][low[b.textContent]||0]);
}
/* Distance between notes: each new note is found from the one before, by counting lines and spaces. */
const DIST=['','et trin','et spring','en kvart','en kvint'], far=k=>k?`${DIST[Math.abs(k)]} ${k>0?'op':'ned'}`:'den samme node';
let trail=0; // how many notes in this hand so far
function nextFrom(){
  const hs={both:['R','L'],treble:['R'],bass:['L']}[radio('clef')];
  let h=q&&q.clef=='bass'?'L':'R', d=q&&staffOf(h).bottom+q.step;
  const [lo,hi]=h=='R'?[28,39]:[17,28];
  if(!hs.includes(h)||d==null||q.from==null||d<lo||d>hi||trail>=8){trail=0;h=hs.length<2?hs[0]:q&&q.from!=null&&h=='R'?'L':'R';d=h=='R'?30+Math.floor(Math.random()*7):20+Math.floor(Math.random()*7)}
  const [a,b]=h=='R'?[28,39]:[17,28], can=[1,-1,1,-1,2,-2,2,-2,3,-3,4,-4].filter(k=>d+k>=a&&d+k<=b), k=can[Math.floor(Math.random()*can.length)];
  trail++;return {h,d:d+k,from:d};
}
function newRound(){$('a-'+$('ask').value).checked=true;trail=0;if(q)q.from=null;$('pool').disabled=$('ask').value=='dist';rows();fade();round={size:+$('rounds').value,done:0,ok:0,t0:now(),over:0};next()}
function endRound(){
  const sec=Math.round(now()-round.t0), id=[radio('clef'),$('ask').value=='dist'?'dist':$('pool').value,round.size].join('-'), b=bests(), was=b[id], top=!was||round.ok>was.ok||round.ok==was.ok&&sec<was.sec;
  if(top){b[id]={ok:round.ok,sec};store.write('nodetraener-best',b)}
  round.over=now();locked=true;
  say(`${round.ok} af ${round.size} rigtige i første forsøg på ${sec} sekunder. ${top?(was?'Ny personlig rekord!':'Det er dit første resultat.'):`Din rekord er ${was.ok} på ${was.sec} sekunder.`} Tryk på en tangent for at tage en ny runde.`,top?'yes':'');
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
  const dist=$('ask').value=='dist', n=dist?nextFrom():pickNote(choices(),q&&(q.clef=='treble'?'R':'L')+(staffOf(q.clef=='treble'?'R':'L').bottom+q.step));
  q={clef:n.h=='R'?'treble':'bass',step:n.d-staffOf(n.h).bottom,from:dist?n.from:null};
  const fresh=growing()&&learnt[n.h+n.d]==null;fade();
  locked=false;clear();draw();shown=now();first=true;
  const nr=round.size?` Node ${round.done+1} af ${round.size}.`:growing()?known():'';
  if(fresh)say(`Ny node: ${nameOf(q)}, som sidder ${place(q.step)}. Find den på klaveret.${nr}`);
  else if(dist)say(`${trail<2?`Begynd ved ${nameD(n.from)}, noden til venstre.`:`Nu fra ${nameD(n.from)}.`} Hvor langt er der til den næste node? Tryk på dens tangent.${nr}`);
  else if(typeof was=='string')say(`${was} var rigtigt.${nr||' Hvad er den næste?'}`,'yes');
  else say(!round.done&&$('pool').value=='weak'&&!weakest().length?'Der er ingen svage noder lige nu, så alle noder er med.':`Hvilken node er det? Tryk på tangenten.${nr}`);
}
// Every way of playing ends here: m is the MIDI number of the key, and the octave has to match.
function played(m,v){
  if($('picker').open)return pickKey(m);
  if(mode=='sight')return pressSight(m,v);
  if(mode=='stream')return pressFlow(m);
  if(mode=='theory')return theoryKey(m);
  if(mode=='scales')return pressScale(m);
  if(mode=='menu'||mode=='stats'||mode=='goals')return flash(m,true);
  if(round.over&&now()-round.over>1)return newRound();
  if(locked)return;
  const n=N[SEMI.indexOf(m%12)], want=midiOf(q), r=nameOf(q), hand0=q.clef=='treble'?'R':'L';
  clear();light(m,m==want);
  const hand=q.clef=='treble'?'R':'L';
  if(m!=want)first=false;
  if(m==want){
    locked=true;round.done++;if(first)round.ok++;$('staff').querySelectorAll('.ghost').forEach(e=>e.remove());$('staff').setAttribute('class','right');
    if(growing()){const k=hand0+(staffOf(hand0).bottom+q.step), was=learnt[k]||0;learnt[k]=first?Math.min(SURE,was+1):Math.max(0,was-1);store.write(LEARN,learnt);fade()}
    if(q.from!=null){const k=staffOf(hand0).bottom+q.step-q.from;say(`Rigtigt! Fra ${nameD(q.from)} til ${r} er der ${far(k)}${Math.abs(k)<3?`, også kaldet en ${Math.abs(k)==1?'sekund':'terts'}`:''}.`,'yes')}else
    say(`Rigtigt! ${r} sidder ${place(q.step)}.`,'yes');
    timer=setTimeout(()=>next(r),q.from==null?250:700); // just long enough to see the green
  }else say(!n?'Det er en sort tangent. Prøv en hvid.':n==r?`${n} er den rigtige node, men i en forkert oktav. Spil den ${m>want?'dybere':'højere'}.`:q.from!=null?`Ikke ${n}. Noden er ${far(staffOf(hand0).bottom+q.step-q.from)} fra ${nameD(q.from)}.`:`Ikke ${n}. Prøv igen.`,'no');
  if(m!=want){const both=radio('clef')=='both', S=both?18:26;ghost($('staff'),hand,m,draw.x+3.4*S,btm(hand,S,both),S)};
}
let access=null;
const mstat=t=>{$('mstat').textContent=t;$('plug').setAttribute('aria-label',t)};
const trouble=t=>{mstat(t);$('plug').classList.add('bad')};
const panel=open=>{$('mbox').hidden=!open;if(open){const p=$('plug').getBoundingClientRect(), b=$('mbox');b.style.top=p.bottom+10+'px';b.style.left=Math.max(16,Math.min(p.left,innerWidth-b.offsetWidth-16))+'px'}$('plug').setAttribute('aria-expanded',open)};
function wire(){
  const ins=[...access.inputs.values()].filter(i=>i.state=='connected');
  for(const i of ins)i.onmidimessage=e=>{const [a,b,v]=e.data;if((a&240)==144&&v>0){heard(b,v);if(!command(b))played(b,v)}else if((a&240)==128||(a&240)==144){pressing.delete(b);letGo(b);releaseSight(b)}};pressing.clear();
  $('mbox').classList.toggle('on',!!ins.length);$('plug').classList.toggle('on',!!ins.length);hints();$('plug').classList.remove('bad');$('midi').hidden=!!ins.length;
  if(!ins.length)$('heard').textContent='';else if(!$('heard').textContent)$('heard').textContent='Tryk på en tangent for at prøve det';
  mstat(ins.length?`Forbundet: ${ins.map(i=>i.name||'MIDI-enhed').join(', ')}`:'Intet klaver fundet endnu. Det bliver forbundet af sig selv, når det er tændt og sat til.');
}
/* Between pieces in Sight reading the real piano works the buttons: middle C is Start, the D beside it New piece, the E Hear the piece.
   Only one key by itself, and only after a moment of quiet, so the last note of a piece or a bit of playing sets nothing off. */
const DOES={60:'play',62:'fresh',64:'listen'}, pressing=new Map();
let quiet=-9, armed=null, lastDone=0;
// A key going down only gets ready. It counts when it was let go again quickly and nothing else was played around it, so chords and tunes do nothing. Right after one button the others work too, but a new piece needs a pause.
function command(m){
  const t=now();for(const [k,at] of pressing)if(t-at>20)pressing.delete(k); // a release that never came
  pressing.set(m,t);if(armed)clearTimeout(armed.wait);
  const tune=armed&&armed.m!=m;armed=null;
  const b=mode=='sight'&&!run&&$('pkeys').checked&&$('mbox').hidden&&DOES[m];
  if(!b||tune){quiet=t;lastDone=0;return false}
  if(pressing.size>1||t-quiet<1.5&&!(lastDone&&(m==lastDone||m!=62))||$(b).disabled)return false;
  armed={m,t};return true;
}
function letGo(m){if(armed&&armed.m==m&&!armed.wait){if(now()-armed.t>.6)armed=null;else armed.wait=setTimeout(doIt,350)}}
function doIt(){
  const a=armed;armed=null;if(!a||mode!='sight'||run||!$('mbox').hidden||$(DOES[a.m]).disabled||!$('pkeys').checked)return;
  $(DOES[a.m]).click();quiet=now();lastDone=a.m;
  if(a.m!=62&&navigator.userActivation&&!navigator.userActivation.hasBeenActive)tell('smsg','Klik på siden én gang, så browseren må afspille lyd','no');
}
const hints=()=>document.body.classList.toggle('bykeys',$('plug').classList.contains('on')&&$('pkeys').checked);
// The meter jumps to how hard the key was struck, then falls back. It moves for every key the computer receives.
function heard(m,v){
  const n=N[SEMI.indexOf(m%12)];
  $('heard').textContent=`Hørte ${n||N[SEMI.indexOf(m%12-1)]+'♯'}${Math.floor(m/12)-1}`;
  const bars=[$('force'),$('plug').querySelector('s')], size=x=>{for(const b of bars){b.classList.toggle('hit',x>0);b.firstChild.style.transform=`scaleX(${x})`}};
  size(Math.max(.08,v/127));clearTimeout(heard.t);heard.t=setTimeout(()=>size(0),180);;
}
async function connect(){
  if(access)return wire();
  if(!navigator.requestMIDIAccess)return trouble('Denne browser kan ikke bruge et digitalpiano. Åbn siden i Chrome eller Edge på en computer.');
  mstat('Sig ja, når browseren spørger om MIDI-enheder.');
  try{access=await navigator.requestMIDIAccess();access.onstatechange=wire;wire()}
  catch{trouble(self.claude?'Claude-appen lader ikke siden bruge dit klaver. Brug webudgaven i Chrome eller Edge.':'Browseren blokerer klaveret. Klik på ikonet til venstre for webadressen, åbn webstedets indstillinger, sæt MIDI-enheder til Tillad, og genindlæs siden.')}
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
    else h+=`<button type="button" class="k" data-m="${m}" tabindex="-1" aria-label="Sort tangent over ${N[SEMI.indexOf(m%12-1)]}${o}" style="left:${w/52*100}%"></button>`;
  }
  $('keys').innerHTML=h;
}
const tap=m=>{if($('sound').checked)tone(m);played(m)};
// A letter has no octave, so it plays the note asked for when the name is right, and the one nearest middle C if not.
function letter(n){
  const c=60+SEMI[N.indexOf(n)];
  if(mode=='menu'||mode=='stats'||mode=='goals'||mode=='theory')return tap(c);
  if(mode=='scales'){const f=sc.places[sc.n];const x=f&&f.find(x=>nameD(x.d)==n&&!sc.got.has(midiN(x)));return tap(x?midiN(x):c)}
  if(mode=='single')return tap(n==nameOf(q)?midiOf(q):c);
  if(mode=='stream'){const f=F&&F.items.find(x=>!x.st);if(f&&f.up){const u=f.up.find(u=>nameD(f.d+u)==n&&!f.got.has(f.d+u));return tap(u==null?c:midiD(f.d+u))}return tap(f&&nameD(f.d)==n?midiD(f.d):c)}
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
$('show').addEventListener('click',()=>{if(locked)return;const r=nameOf(q);first=false;clear();light(midiOf(q),true);say(`Det er ${r}, ${place(q.step)}. Tryk på ${r} for at fortsætte.`)});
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
// soft = a click between the beats
function tick(accent,delay,soft){if(!ac)return;if(soft)blip('sine',740,ac.currentTime+Math.max(0,delay),.035,.13);else BEATS[$('beatsound').value](accent,ac.currentTime+Math.max(0,delay))}
function tryBeat(){audio();for(let i=0;i<4;i++)tick(i==0,.05+i*.45)}

/* ---------- Drawing shared by all modes ----------
   A pitch is a diatonic number d: C4 (middle C) = 28, one more per white key. */
const G={"rest1":"M282 -109V-17C282 -2 270 9 256 9H26C11 9 0 -2 0 -17V-109C0 -123 11 -135 26 -135H256C270 -135 282 -123 282 -109Z","rest2":"M282 24V116C282 131 270 142 256 142H26C11 142 0 131 0 116V24C0 10 11 -2 26 -2H256C270 -2 282 10 282 24Z","rest8":"M134 107C134 144 104 174 67 174C30 174 0 144 0 107C0 86 12 68 27 56C36 50 45 45 55 43C63 41 72 39 81 39C95 39 109 42 120 46C134 50 143 54 156 61C158 62 160 62 161 62C165 62 166 58 166 53C166 50 166 46 165 42C162 27 90 -172 72 -238C72 -250 95 -251 101 -251C112 -251 126 -249 136 -241C139 -239 237 112 237 112C241 130 246 146 247 151C247 161 237 166 235 167C233 167 230 167 224 163C217 157 167 97 134 97Z","rest16":"M208 111C208 149 178 179 140 179C103 179 72 149 72 111C72 91 84 72 100 60C108 54 118 49 128 46C135 44 143 43 152 43C166 43 182 46 194 50C208 54 217 58 230 65C233 66 235 67 237 67C240 67 242 65 242 60C242 57 241 52 239 45C237 37 193 -101 184 -120C176 -139 149 -151 135 -151C136 -147 136 -144 136 -141C136 -103 105 -73 68 -73C30 -73 0 -103 0 -141C0 -161 12 -180 28 -192C36 -198 45 -203 55 -206C63 -208 71 -209 80 -209C94 -209 110 -206 122 -202C136 -198 142 -195 155 -188C157 -188 159 -190 159 -193C159 -194 158 -195 158 -196L63 -479C63 -480 62 -481 62 -482C62 -490 71 -500 93 -500C122 -500 127 -488 131 -477L247 -96C273 -11 292 56 292 56C292 56 317 144 319 157C319 159 320 160 320 161C320 167 312 171 310 172C305 172 302 170 299 168C292 162 242 102 208 101Z","mp":"M444 132C416 71 391 34 371 34C365 34 363 37 363 43C363 78 421 165 421 220C421 245 408 274 367 274C338 274 315 260 299 243C289 233 288 229 284 229C279 229 282 237 276 250C270 263 257 274 232 274C203 274 180 260 164 243C154 233 153 229 149 229C144 229 147 236 141 250C135 263 121 273 102 273C49 273 18 230 -13 174C-18 165 -20 160 -20 155C-20 148 -15 144 -9 144C-2 144 1 149 6 157C36 208 56 235 74 235C82 235 85 230 85 223C85 215 82 205 79 198L6 17C4 12 3 9 3 6C3 2 6 0 14 0H63C72 0 75 2 79 12L144 174C156 203 177 224 199 224C211 224 214 218 214 210C214 198 210 187 204 173C204 172 203 172 141 17C139 12 138 9 138 6C138 2 141 0 149 0H198C207 0 210 2 214 12L279 174C291 203 312 224 334 224C346 224 349 218 349 210C349 175 287 72 287 30C287 4 303 -10 332 -10C395 -10 435 45 466 116C496 184 522 235 548 235C556 235 558 230 558 223C558 215 555 205 552 198L429 -107C426 -115 424 -117 414 -117H383C374 -117 370 -121 370 -130C370 -138 374 -142 382 -142H575C584 -142 588 -138 588 -129C588 -121 584 -117 576 -117H536C530 -117 527 -117 527 -114C527 -113 528 -110 529 -107L574 5C576 10 578 17 583 17C588 17 591 7 607 -1C621 -8 634 -10 651 -10C747 -10 825 90 825 185C825 243 789 274 733 274C702 274 680 264 662 248C648 236 645 228 641 228C636 228 639 235 630 252C623 264 608 273 582 273C507 273 475 202 451 148ZM628 24C611 24 603 35 603 56C603 77 611 97 622 125L642 174C656 208 682 237 706 237C723 237 729 222 729 200C729 151 676 24 628 24Z","mf":"M470 251C459 251 454 246 454 235C454 225 459 220 469 220H527C533 220 535 220 535 216C535 214 534 211 533 206L470 -13C442 -111 424 -143 384 -143C371 -143 366 -139 366 -134C366 -126 375 -131 390 -121C402 -113 410 -100 410 -84C410 -58 392 -43 365 -43C335 -43 313 -67 313 -98C313 -142 346 -165 388 -165C464 -165 511 -114 566 -1C595 60 617 122 641 206C641 207 642 208 642 209C642 211 650 220 655 220H720C731 220 736 225 736 236C736 246 731 251 721 251H661C654 251 651 251 651 256C651 259 652 262 653 268C673 355 695 408 745 408C753 408 761 406 761 400C761 394 756 395 745 390C732 384 724 370 724 352C724 324 744 310 769 310C795 310 818 327 818 364C818 401 795 431 732 431C635 431 581 362 548 266C543 251 542 251 528 251ZM367 274C338 274 315 260 299 243C289 233 288 229 284 229C279 229 282 237 276 250C270 263 257 274 232 274C203 274 180 260 164 243C154 233 153 229 149 229C144 229 147 236 141 250C135 263 121 273 102 273C49 273 18 230 -13 174C-18 165 -20 160 -20 155C-20 148 -15 144 -9 144C-2 144 1 149 6 157C36 208 56 235 74 235C82 235 85 230 85 223C85 215 82 205 79 198L6 17C4 12 3 9 3 6C3 2 6 0 14 0H63C72 0 75 2 79 12L144 174C156 203 177 224 199 224C211 224 214 218 214 210C214 198 210 187 204 173C204 172 203 172 141 17C139 12 138 9 138 6C138 2 141 0 149 0H198C207 0 210 2 214 12L279 174C291 203 312 224 334 224C346 224 349 218 349 210C349 175 287 72 287 30C287 4 303 -10 332 -10C370 -10 405 18 437 71C443 81 446 87 446 92C446 98 442 101 437 101C430 101 427 96 422 88C403 58 384 34 371 34C365 34 363 37 363 43C363 78 421 165 421 220C421 245 408 274 367 274Z","pp":"M281 274C250 274 228 264 210 248C196 236 193 228 189 228C184 228 187 235 178 252C171 264 156 273 130 273C71 273 39 231 8 174C3 165 1 160 1 155C1 148 6 144 12 144C19 144 23 150 28 159C57 209 77 235 95 235C103 235 106 230 106 223C106 215 103 205 100 198L-23 -107C-26 -115 -28 -117 -38 -117H-69C-78 -117 -82 -121 -82 -130C-82 -138 -78 -142 -70 -142H123C132 -142 136 -138 136 -129C136 -121 132 -117 124 -117H84C78 -117 75 -117 75 -114C75 -113 76 -110 77 -107L122 5C124 10 126 17 131 17C136 17 139 7 155 -1C169 -8 182 -10 199 -10C295 -10 373 90 373 185C373 243 337 274 281 274ZM636 274C605 274 583 264 565 248C551 236 548 228 544 228C539 228 542 235 533 252C526 264 511 273 485 273C437 273 411 247 389 216C383 207 381 202 381 197C381 190 386 187 392 187C399 187 403 192 408 199C408 199 410 203 412 205C422 218 435 235 450 235C458 235 461 230 461 223C461 215 458 205 455 198L332 -107C329 -115 327 -117 317 -117H286C277 -117 273 -121 273 -130C273 -138 277 -142 285 -142H478C487 -142 491 -138 491 -129C491 -121 487 -117 479 -117H439C433 -117 430 -117 430 -114C430 -113 431 -110 432 -107L477 5C479 10 481 17 486 17C491 17 494 7 510 -1C524 -8 537 -10 554 -10C650 -10 728 90 728 185C728 243 692 274 636 274ZM254 237C271 237 277 222 277 200C277 151 224 24 176 24C159 24 151 35 151 56C151 77 159 97 170 125L190 174C204 208 230 237 254 237ZM609 237C626 237 632 222 632 200C632 151 579 24 531 24C514 24 506 35 506 56C506 77 514 97 525 125L545 174C559 208 585 237 609 237Z","ff":"M213 264C206 264 203 264 203 269C203 272 204 275 205 281C225 368 240 421 279 421C284 421 287 420 287 417C287 410 269 406 269 379C269 350 287 338 311 338C338 338 355 356 355 389C355 415 335 444 278 444C180 444 133 376 100 279C95 264 94 264 80 264H22C11 264 6 259 6 248C6 238 11 233 21 233H79C85 233 87 233 87 229C87 227 86 224 85 219L22 0C-6 -98 -24 -130 -64 -130C-77 -130 -82 -126 -82 -121C-82 -113 -73 -118 -58 -108C-46 -100 -38 -87 -38 -71C-38 -45 -56 -30 -83 -30C-113 -30 -135 -54 -135 -85C-135 -129 -102 -152 -60 -152C16 -152 63 -101 118 12C147 73 169 135 193 219C193 220 194 221 194 222C194 224 202 233 207 233H319C325 233 327 233 327 229C327 227 326 224 325 219L262 0C234 -98 216 -130 176 -130C168 -130 166 -128 166 -125C166 -121 170 -119 181 -112C193 -104 198 -93 198 -77C198 -53 181 -38 157 -38C126 -38 108 -59 108 -90C108 -129 138 -152 180 -152C256 -152 303 -101 358 12C387 73 409 135 433 219C433 220 434 221 434 222C434 224 442 233 447 233H512C523 233 528 238 528 249C528 259 523 264 513 264H453C446 264 443 264 443 269C443 272 444 275 445 281C465 368 487 421 537 421C545 421 553 419 553 413C553 407 548 408 537 403C524 397 516 383 516 365C516 337 536 323 561 323C587 323 610 340 610 377C610 414 587 444 524 444C427 444 373 375 340 279C335 264 334 264 320 264Z","sfz":"M251 264C240 264 235 259 235 248C235 238 240 233 250 233H308C314 233 316 233 316 229C316 227 315 224 314 219L251 0C223 -98 205 -130 165 -130C152 -130 147 -126 147 -121C147 -113 156 -118 171 -108C183 -100 191 -87 191 -71C191 -45 173 -30 146 -30C116 -30 94 -54 94 -85C94 -129 127 -152 169 -152C245 -152 292 -101 347 12C376 73 398 135 422 219C422 220 423 221 423 222C423 224 431 233 436 233H501C512 233 517 238 517 249C517 259 512 264 502 264H442C435 264 432 264 432 269C432 272 433 275 434 281C454 368 476 421 526 421C534 421 542 419 542 413C542 407 537 408 526 403C513 397 505 383 505 365C505 337 525 323 550 323C576 323 599 340 599 377C599 414 576 444 513 444C416 444 362 375 329 279C324 264 323 264 309 264ZM147 273C88 273 47 243 47 190C47 155 66 136 101 112C130 92 139 79 139 59C139 37 120 14 88 14C63 14 46 22 46 29C46 34 52 32 63 39C72 45 77 55 77 68C77 88 60 101 41 101C17 101 0 81 0 54C0 21 34 -10 87 -10C152 -10 202 25 202 83C202 111 192 132 153 161C117 188 105 199 105 218C105 234 117 251 148 251C165 251 179 247 179 240C179 236 174 236 167 231C161 226 157 218 157 207C157 187 172 175 192 175C216 175 229 194 229 213C229 250 198 273 147 273ZM720 268C712 268 707 265 696 262C685 259 669 257 655 257C595 257 566 266 554 266C544 266 539 262 536 253L512 183C510 177 509 172 509 168C509 161 514 158 520 158C527 158 531 164 535 173L545 194C548 200 550 206 556 206C560 206 577 203 606 203C624 203 638 210 644 210C644 206 626 188 625 187L471 31C463 23 459 19 459 11C459 4 464 -1 472 -1C481 -1 487 7 492 11C500 17 508 21 516 21C544 21 564 -10 613 -10C669 -10 695 30 695 71C695 102 677 115 659 115C641 115 626 101 626 80C626 61 639 50 653 50C663 50 666 55 669 55C671 55 672 54 672 52C672 50 670 46 668 42C664 35 657 31 648 31C618 31 609 66 570 66C557 66 551 60 548 60C548 60 555 72 560 77L720 235C728 243 733 249 733 257C733 264 727 268 720 268Z","acc":"M326 105C339 108 339 115 339 123C339 131 339 137 326 141L26 243C22 244 18 245 17 245C8 245 5 239 2 231C1 227 0 224 0 221C0 216 3 211 14 207C14 207 230 134 240 130C245 129 247 126 247 123C247 120 245 118 239 116C228 113 14 40 14 40C3 35 0 30 0 25C0 22 1 19 2 16C5 9 9 1 16 1C17 1 19 1 20 2Z","ten":"M314 0C337 0 338 11 338 24C338 37 338 48 314 48H23C-1 48 -1 37 -1 24C-1 11 -1 0 23 0Z","marc":"M126 247C123 251 120 253 116 253C109 253 106 247 106 247L0 16C-1 14 -1 13 -1 11C-1 6 1 1 6 0C7 -1 10 -1 11 -1C15 -1 20 1 22 6C22 6 76 125 78 129C79 131 80 132 82 132C84 132 86 131 88 129C89 125 145 6 145 6C148 2 152 0 156 0H224C231 1 235 5 235 11C235 13 235 15 234 16Z","ferm":"M302 221C515 221 558 63 568 25C569 22 569 19 570 18C577 4 581 -3 591 -3C600 -3 605 1 605 11C605 14 605 17 604 21C542 327 333 329 304 329C272 329 65 327 4 21C3 17 3 13 3 10C3 0 8 -3 16 -3C25 -3 30 4 36 18C37 19 38 23 39 27C51 68 96 221 302 221ZM358 52C358 81 333 106 303 106C274 106 249 81 249 52C249 22 274 -3 303 -3C333 -3 358 22 358 52Z","ped":"M287 555C227 554 181 548 124 520C74 495 0 439 0 359C0 315 26 261 85 261C131 261 167 314 167 375C167 402 162 407 156 407C148 407 147 398 142 381C138 366 126 333 96 333C67 333 59 359 59 381V385C62 479 160 529 245 529C253 529 259 528 259 522C259 514 250 502 244 492C240 486 212 440 197 407C190 391 190 384 190 379C190 353 231 308 245 289C258 271 286 244 286 211C286 191 280 178 265 158C252 140 251 139 232 132C188 116 102 61 102 20C102 3 119 -8 136 -8C166 -8 194 23 238 75L252 92C257 98 261 104 269 104C309 104 324 -3 377 -3C394 -3 407 0 438 29L464 54C468 58 472 62 476 62C478 62 479 60 483 52C498 20 523 -6 562 -6C593 -6 621 9 657 46C674 64 681 74 686 74C690 74 692 69 696 62C715 25 748 -3 800 -3C860 -3 923 57 923 172C923 262 888 360 768 423C713 452 658 476 550 498C545 499 538 500 532 500C522 500 519 494 519 488C519 481 525 476 542 472C639 449 705 415 743 385C827 320 849 242 849 154C849 85 837 27 800 27C767 27 745 92 745 159C745 218 754 262 786 294C792 300 793 303 793 307C793 313 789 318 782 318C777 318 770 316 759 310C710 283 677 234 677 150V132C677 111 675 104 655 84C624 53 609 48 592 48C578 48 564 57 549 82C546 87 542 94 539 103C538 107 537 110 537 113C537 116 539 118 546 123L556 130C602 163 651 197 651 254C651 293 625 315 586 315C551 315 521 301 502 279C474 247 462 208 462 151C462 137 463 122 466 106V102C466 99 465 97 460 93C444 82 434 77 420 77C397 77 379 94 362 111C345 128 329 137 313 141C302 144 296 143 296 147C296 150 298 153 303 160C318 181 333 207 344 230C350 243 354 254 354 270C354 302 333 321 298 362C269 396 256 416 256 437C256 450 267 480 279 500C295 527 310 530 321 530C354 530 378 520 401 493C416 476 424 453 424 433C424 411 410 399 392 399C375 399 361 404 348 418C342 424 338 432 329 432C323 432 319 427 319 419C319 396 354 327 419 327C465 327 494 364 494 408C494 445 483 470 464 491C421 538 366 555 293 555ZM566 280C582 280 589 266 589 238C589 205 572 181 542 157C537 153 533 151 531 151C529 151 527 153 527 158C526 170 525 182 525 196C525 240 536 280 566 280ZM976 86C951 86 933 68 933 43C933 18 951 0 976 0C1001 0 1019 18 1019 43C1019 68 1001 86 976 86Z","pedup":"M404 275C385 275 370 267 358 255C344 241 338 236 323 236H318C300 236 295 237 289 251C287 256 286 259 286 262C286 269 291 275 300 284L304 288C313 297 322 298 340 298C359 298 372 301 386 315C394 323 399 335 399 348C399 360 395 373 384 384C374 394 360 399 348 399C335 399 323 394 315 386C301 372 298 359 298 340C298 322 297 313 288 304L284 300C275 291 269 286 262 286C259 286 256 287 251 289C238 294 236 300 236 318V323C236 338 241 344 255 358C267 370 275 385 275 404C275 434 252 450 225 450C198 450 175 434 175 404C175 385 183 370 195 358C209 344 214 338 214 323V318C214 300 212 294 199 289C194 287 191 286 188 286C181 286 175 291 166 300L162 304C153 313 152 322 152 340C152 359 149 372 135 386C127 394 115 399 102 399C90 399 76 394 66 384C55 373 51 360 51 348C51 335 56 323 64 315C78 301 91 298 110 298C128 298 137 297 146 288L150 284C159 275 164 269 164 262C164 259 163 256 161 251C155 237 150 236 132 236H127C112 236 106 241 92 255C80 267 65 275 46 275C16 275 0 252 0 225C0 198 16 175 46 175C65 175 80 183 92 195C106 209 112 214 127 214H132C150 214 155 213 161 199C163 194 164 191 164 188C164 181 159 175 150 166L146 162C137 153 128 152 110 152C91 152 78 149 64 135C56 127 51 115 51 102C51 90 55 77 66 66C76 56 90 51 102 51C115 51 127 56 135 64C149 78 152 91 152 110C152 128 153 137 162 146L166 150C175 159 181 164 188 164C191 164 194 163 199 161C212 156 214 150 214 132V127C214 112 209 106 195 92C183 80 175 65 175 46C175 16 198 0 225 0C252 0 275 16 275 46C275 65 267 80 255 92C241 106 236 112 236 127V132C236 150 238 156 251 161C256 163 259 164 262 164C269 164 275 159 284 150L288 146C297 137 298 128 298 110C298 91 301 78 315 64C323 56 335 51 348 51C360 51 374 56 384 66C395 77 399 90 399 102C399 115 394 127 386 135C372 149 359 152 340 152C322 152 313 153 304 162L300 166C291 175 286 181 286 188C286 191 287 194 289 199C295 213 300 214 318 214H323C338 214 344 209 358 195C370 183 385 175 404 175C434 175 450 198 450 225C450 252 434 275 404 275ZM225 188C214 188 205 191 198 198C192 204 188 214 188 225C188 236 192 246 198 252C205 259 214 262 225 262C236 262 245 259 252 252C258 246 262 236 262 225C262 214 258 204 252 198C245 191 236 188 225 188Z","segno":"M135 665C141 665 148 663 151 652L153 645C160 618 175 559 226 559C235 559 244 560 255 564C284 574 295 598 295 626C295 641 292 657 287 673C271 719 204 736 153 736C83 736 4 650 4 551C4 527 9 502 20 477C52 404 197 315 205 312C209 310 211 308 211 304C211 300 209 295 205 288C198 274 54 15 54 15C52 11 51 6 51 2C51 -8 56 -18 65 -23C70 -26 74 -27 79 -27C89 -27 99 -21 104 -12C104 -12 259 268 262 274C262 273 270 279 274 279C289 276 489 217 489 122C489 83 465 57 433 52C431 52 428 51 426 51C407 51 390 65 390 96V107C390 145 365 173 337 173C333 173 329 172 325 171C288 162 254 146 254 106C254 102 254 98 255 93C262 50 307 -8 375 -8C388 -8 402 -6 417 -1C497 26 550 91 550 174C550 183 549 193 548 203C533 313 375 402 363 408C351 415 346 419 346 424C346 426 347 428 348 430C353 438 508 717 508 717C511 722 512 726 512 731C512 741 506 751 497 756C493 758 488 759 484 759C474 759 464 754 459 745C459 745 300 458 294 449C291 444 289 441 285 441C282 441 279 442 275 444C266 447 115 505 89 550C83 561 75 582 75 603C75 630 87 658 129 665ZM415 466C415 435 441 409 472 409C504 409 529 435 529 466C529 498 504 523 472 523C441 523 415 498 415 466ZM140 264C140 295 115 321 83 321C52 321 26 295 26 264C26 232 52 207 83 207C115 207 140 232 140 264Z","coda":"M937 400H818C808 588 668 739 506 752V881C506 894 495 898 482 898C469 898 458 894 458 881V752C296 739 157 589 146 400H14C0 400 -4 389 -4 376C-4 363 0 352 14 352H146C157 165 296 13 458 0V-140C458 -154 469 -158 482 -158C495 -158 506 -154 506 -140V0C668 13 808 165 818 352H937C951 352 955 363 955 376C955 389 951 400 937 400ZM653 400H506V696C646 684 653 562 653 400ZM458 696V400H316C316 562 316 684 458 696ZM316 352H458V48C329 63 317 198 316 352ZM506 48V352H653C650 199 631 63 506 48Z","trill":"M266 390C262 390 256 388 253 387L204 371C195 368 191 365 187 355L151 267C147 257 146 255 143 255C139 255 133 260 124 264C110 270 97 273 82 273C35 273 0 245 0 203C0 172 21 146 66 146C78 146 91 148 97 148C99 148 100 147 100 145C100 143 99 140 97 135L86 108C75 81 67 61 67 40C67 12 86 -10 124 -10C176 -10 226 32 226 106C226 130 222 152 213 174C211 179 210 181 210 184C210 190 216 195 232 204L238 207C273 228 297 242 316 242C325 242 329 239 329 227C329 217 326 205 323 198L250 17C248 12 247 9 247 6C247 2 250 0 258 0H307C316 0 319 2 323 12L388 174C401 207 433 244 455 244C461 244 465 242 465 238C465 229 443 226 443 198C443 178 458 166 479 166C503 166 521 186 521 221C521 250 506 274 469 274C443 274 422 260 407 243C398 233 397 229 393 229C388 229 392 236 384 251C377 264 362 273 340 273C300 273 262 253 241 242C228 235 222 231 217 231C215 231 214 232 214 234C214 238 217 244 219 249L269 373C271 378 272 381 272 384C272 388 270 390 266 390ZM82 250C94 250 109 246 120 240C129 235 133 231 133 226C133 223 131 218 129 213L125 203C120 190 116 187 103 184C90 181 78 179 68 179C35 179 27 195 27 209C27 227 42 250 82 250ZM189 167C192 167 192 164 194 159C202 141 203 123 203 105C203 61 176 21 147 21C139 21 136 26 136 33C136 41 140 54 144 64C144 65 145 65 183 160C185 165 186 167 189 167Z","mord":"M379 184V319H348V150L319 116C315 111 309 111 305 116C269 158 215 220 210 227C202 235 196 244 179 245C170 245 165 242 157 236L14 74C8 68 1 58 1 51C1 45 6 41 21 41C37 41 51 55 61 65C74 76 86 88 100 99C110 107 117 112 122 112C127 112 131 108 137 100L224 7C228 2 236 0 244 0C251 0 258 2 262 6C272 12 330 65 346 79V-73H378V106C382 109 386 111 390 111C395 111 400 108 406 100C410 94 484 17 493 7C497 2 505 0 512 0C520 0 527 2 531 6C539 12 702 190 715 205L717 208C723 214 729 221 729 228C729 231 728 234 724 237C717 242 710 245 703 245C696 245 690 242 685 238C674 229 605 143 593 132C585 125 580 122 575 122C568 122 562 127 557 132C549 140 483 222 473 231C464 239 456 245 448 245C440 245 435 243 426 236C417 229 410 219 403 211Z","strill":"M298 116 209 226C202 235 196 243 178 245C171 245 165 243 156 236C110 186 61 129 11 73C6 67 0 60 0 50C0 44 5 40 20 40C20 40 20 40 21 40C29 40 38 43 49 53L110 107C113 110 117 111 121 111C126 111 130 107 137 99C141 94 215 17 223 7C227 2 235 0 243 0C251 0 258 2 262 5L370 103C377 109 382 111 385 111C390 111 393 107 401 99C406 94 479 17 488 7C492 2 500 0 508 0C516 0 523 2 527 5C534 11 698 189 711 204C717 212 725 223 725 227C725 230 723 234 719 237C712 242 705 245 698 245C692 245 686 242 680 238C669 229 600 142 589 131C581 124 575 121 570 121C563 121 558 126 553 131C544 140 478 221 468 230C460 238 452 244 445 244C436 244 430 243 421 236C412 228 405 219 398 211C370 180 340 148 308 116C305 112 301 112 298 116Z","turn":"M371 218C340 218 315 204 315 174C315 152 330 138 351 138C380 138 381 161 402 161C419 161 435 140 435 114C435 71 405 50 370 50C338 50 305 77 262 125C213 179 169 217 104 217C38 217 0 167 0 103C0 31 46 0 89 0C120 0 145 14 145 44C145 66 130 80 109 80C80 80 79 57 58 57C41 57 25 78 25 104C25 147 55 168 90 168C122 168 155 141 198 93C247 39 291 1 356 1C422 1 460 51 460 115C460 187 414 218 371 218Z","ctime":"M233 251C203 251 168 243 141 231C52 192 5 85 5 -10C5 -19 5 -28 6 -37C11 -91 37 -142 70 -182C108 -228 163 -249 223 -249C398 -249 424 -90 424 -61C424 -39 413 -39 409 -39C401 -39 394 -40 394 -57C394 -186 284 -216 252 -216C171 -216 128 -137 128 28C128 193 204 227 258 227C310 227 331 203 331 193C331 184 328 171 313 171C273 171 250 128 250 97C250 40 299 22 327 22C327 22 403 25 403 108C403 239 252 251 233 251Z","cut":"M398 -40C394 -40 388 -42 388 -57C388 -185 278 -215 246 -215C236 -215 228 -214 220 -212C216 -211 210 -205 210 -197V199C210 206 228 223 235 224C241 225 247 225 252 225C303 225 325 201 325 191C325 183 322 169 307 169C267 169 244 126 244 95C244 39 293 21 321 21C321 21 397 24 397 107C397 237 246 249 227 249C225 249 228 248 221 248C215 249 210 266 210 271V344C210 352 203 361 192 361C184 361 175 352 175 344V256C175 249 165 240 163 240L136 230C46 191 0 85 0 -10C0 -19 0 -29 1 -38C6 -91 31 -141 66 -182C90 -211 121 -231 156 -240C163 -243 175 -256 175 -265V-342C175 -351 184 -359 192 -359C203 -359 210 -351 210 -342V-263C210 -257 214 -252 221 -249C391 -246 418 -90 418 -59C417 -40 407 -40 402 -40ZM175 -163C175 -172 172 -175 169 -175C167 -175 165 -174 164 -172C137 -134 123 -67 123 26C123 102 139 149 161 180C162 182 163 182 164 182C169 182 175 174 175 166Z","six":"M260 100C272 88 289 83 305 83C313 83 322 85 330 87C361 95 385 127 385 159C385 163 385 166 384 170C379 203 351 227 321 238C297 248 268 251 242 251C166 250 95 213 59 145C37 103 20 50 20 3V-1C21 -47 29 -99 51 -139C72 -177 106 -218 145 -235C170 -246 200 -249 225 -249C270 -249 320 -242 356 -213C391 -185 414 -140 414 -95C414 -39 384 -5 352 19C325 39 294 50 263 50C231 50 198 38 172 15C170 13 168 13 166 13C160 13 157 21 157 37C160 222 219 227 240 227C260 227 273 222 273 212C273 198 254 186 248 174C243 165 241 155 241 145C241 130 246 115 256 104C257 102 259 101 260 100ZM222 2C254 2 281 -48 281 -110C281 -172 254 -222 222 -222C190 -222 164 -172 164 -110C164 -48 190 2 222 2Z","eight":"M334 36C370 59 394 92 394 142C394 244 247 259 220 259C104 259 25 206 25 122C25 53 64 16 112 -11C60 -36 20 -69 20 -132C20 -219 110 -259 209 -259C309 -259 416 -216 416 -81C416 -21 381 12 334 36ZM282 59C202 87 117 104 117 167C117 209 174 230 218 230C250 230 335 214 335 144C335 104 315 78 282 59ZM205 -226C138 -226 77 -192 77 -127C77 -87 112 -50 156 -33C229 -65 303 -86 303 -152C303 -192 272 -226 205 -226Z","two":"M421 -91C421 -79 416 -77 409 -77C401 -77 398 -81 396 -87C396 -88 395 -89 395 -90C385 -114 377 -133 356 -133C351 -133 346 -132 339 -130C326 -125 319 -124 309 -119C289 -111 242 -95 201 -95C188 -95 175 -97 164 -101C186 -65 271 -35 293 -29C308 -25 350 -17 383 10C407 29 426 58 426 102C426 149 406 183 380 205C329 248 251 254 229 254C202 254 168 253 142 247C107 240 72 219 48 191C31 170 20 145 20 118C20 104 23 90 29 75C44 44 75 20 111 20C172 20 181 83 181 108C181 168 112 171 112 191C114 205 132 229 191 229C280 229 281 162 281 133C281 95 269 60 247 31C211 -17 183 -41 134 -71C79 -106 40 -155 23 -218C23 -220 22 -222 22 -224C22 -235 29 -248 40 -255C43 -257 46 -257 48 -257C70 -257 82 -196 141 -196C181 -196 196 -250 285 -250C328 -250 405 -246 421 -91Z","nat":"M141 181C139 181 138 180 137 180C137 180 73 157 47 157C41 157 37 158 37 162V329C37 336 31 341 25 341H12C5 341 0 336 0 329V-186C0 -192 3 -195 8 -195C9 -195 11 -194 12 -194C12 -194 14 -194 15 -193C29 -187 85 -163 114 -163C124 -163 131 -166 131 -174V-323C131 -330 136 -335 143 -335H156C162 -335 168 -330 168 -323V179C168 184 164 187 160 187C159 187 157 187 156 186ZM37 39C37 53 98 79 122 79C128 79 131 78 131 74V-29C131 -47 74 -70 49 -70C42 -70 37 -68 37 -64Z","dsharp":"M190 -32C179 -26 143 -6 143 1C143 15 176 30 190 35C194 35 198 34 202 34C218 34 233 38 240 44C245 49 247 64 247 80C247 97 244 115 240 120C236 125 220 127 203 127C185 127 167 125 162 120C158 117 157 99 157 81C152 70 136 34 124 34C110 34 94 67 90 81C90 98 87 116 82 120C78 125 62 127 46 127C29 127 11 125 5 120C2 118 0 101 0 83C0 65 2 47 5 44C12 38 30 34 47 34C51 34 54 35 57 35C68 29 104 9 104 2C104 -11 72 -27 58 -32H48C30 -32 11 -34 5 -39C2 -42 0 -59 0 -77C0 -95 2 -113 5 -115C12 -121 28 -125 45 -125C60 -125 76 -122 82 -115C88 -110 90 -93 90 -77C90 -76 91 -74 92 -73C98 -59 110 -31 123 -31C136 -31 153 -63 157 -77C157 -95 158 -112 162 -115C169 -121 185 -125 202 -125C218 -125 233 -122 240 -115C245 -110 247 -95 247 -79C247 -62 244 -44 240 -39C235 -34 217 -32 200 -32Z","flag16":"M272 -796C276 -791 279 -734 279 -686V-664C279 -622 268 -581 250 -544C250 -541 249 -539 249 -535C249 -533 249 -531 250 -528C253 -522 275 -462 275 -401C275 -388 274 -377 272 -365C262 -297 236 -269 164 -191C110 -133 54 -117 37 -11C35 0 23 2 17 2C11 2 0 -1 0 -8V-396H5C67 -398 138 -400 207 -540C230 -588 239 -637 239 -689C239 -718 236 -748 231 -778C230 -782 230 -784 230 -787C230 -801 237 -809 244 -811C247 -812 249 -813 252 -813C259 -813 266 -809 272 -796ZM209 -459C193 -434 176 -414 155 -390C108 -336 62 -312 41 -230C40 -229 40 -228 40 -227C40 -223 46 -217 54 -217H62C123 -217 177 -273 210 -322C228 -348 237 -379 237 -411C237 -418 237 -424 236 -431C234 -439 234 -449 229 -457C228 -460 221 -463 216 -463C213 -463 211 -462 209 -459Z",
  "p":"M274 274C243 274 221 264 203 248C189 236 186 228 182 228C177 228 180 235 171 252C164 264 149 273 123 273C64 273 32 231 1 174C-4 165 -6 160 -6 155C-6 148 -1 144 5 144C12 144 16 150 21 159C50 209 70 235 88 235C96 235 99 230 99 223C99 215 96 205 93 198L-30 -107C-33 -115 -35 -117 -45 -117H-76C-85 -117 -89 -121 -89 -130C-89 -138 -85 -142 -77 -142H116C125 -142 129 -138 129 -129C129 -121 125 -117 117 -117H77C71 -117 68 -117 68 -114C68 -113 69 -110 70 -107L115 5C117 10 119 17 124 17C129 17 132 7 148 -1C162 -8 175 -10 192 -10C288 -10 366 90 366 185C366 243 330 274 274 274ZM247 237C264 237 270 222 270 200C270 151 217 24 169 24C152 24 144 35 144 56C144 77 152 97 163 125L183 174C197 208 223 237 247 237Z","f":"M16 264C5 264 0 259 0 248C0 238 5 233 15 233H73C79 233 81 233 81 229C81 227 80 224 79 219L16 0C-12 -98 -30 -130 -70 -130C-83 -130 -88 -126 -88 -121C-88 -113 -79 -118 -64 -108C-52 -100 -44 -87 -44 -71C-44 -45 -62 -30 -89 -30C-119 -30 -141 -54 -141 -85C-141 -129 -108 -152 -66 -152C10 -152 57 -101 112 12C141 73 163 135 187 219C187 220 188 221 188 222C188 224 196 233 201 233H266C277 233 282 238 282 249C282 259 277 264 267 264H207C200 264 197 264 197 269C197 272 198 275 199 281C219 368 241 421 291 421C299 421 307 419 307 413C307 407 302 408 291 403C278 397 270 383 270 365C270 337 290 323 315 323C341 323 364 340 364 377C364 414 341 444 278 444C181 444 127 375 94 279C89 264 88 264 74 264Z","flat": "M12 -170C15 -174 18 -175 21 -175C24 -175 27 -173 27 -173C57 -156 81 -129 106 -112C195 -50 226 11 226 57C226 114 182 150 136 153C119 153 95 145 81 136C75 131 64 122 59 122C57 122 56 122 54 123C47 126 43 133 43 140C44 162 50 402 50 422C50 433 41 439 31 439C17 439 1 429 0 411C0 411 4 -160 12 -170ZM47 -81C47 -81 44 -21 44 19C44 35 45 47 46 51C53 71 93 100 116 100C145 100 157 67 157 42C157 -12 111 -66 68 -93C64 -95 61 -96 58 -96C49 -96 47 -86 47 -81Z",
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
    if(u==.5&&!beam)s+=glyph(G.flag16,sx-.7,ye,S);
  }
  if(u==3||u==6)s+=`<circle cx="${x+w+.55*S}" cy="${y-(st%2?0:S/2)}" r="${.2*S}" fill="currentColor"/>`;
  const label=n.st=='miss'?(n.tap?'×':nameN(n)):n.tag;
  if(label)s+=beam&&beam.chord?`<text x="${x+w+1.1*S}" y="${y+5}">${label}</text>`:`<text x="${x+w/2}" y="${up?y+(n.dot?2.9:2.2)*S:y-(n.dot?1.8:1.1)*S}">${label}</text>`;
  return s;
}
const flash=(m,ok)=>{clear();light(m,ok);clearTimeout(flash.t);flash.t=setTimeout(clear,260)};
const tell=(id,m,c='')=>{$(id).textContent=m;$(id).className='msg '+c};
const plural=(n,w)=>`${n} ${{note:['node','noder'],day:['dag','dage'],['wrong '+'key']:['forkert tangent','forkerte tangenter']}[w][n==1?0:1]}`;
let now=()=>performance.now()/1000;

/* ---------- Sight reading ---------- */
/* Stages: 1 five fingers moving by step, 2 five fingers with skips, 3 eighth notes over an octave,
   4 dotted notes, rests and leaps, 5 key signatures with one sharp or flat, 6 chords and up to two sharps or flats. */
const RANGE={R:[,[28,32],[28,32],[28,35],[28,39],[28,39],[28,39]],L:[,[21,25],[21,25],[18,25],[17,28],[17,28],[17,28]]};
const KEYS={C:{name:'C-dur',tonic:0,sign:0,on:[]},G:{name:'G‑dur',tonic:4,sign:1,on:[3]},F:{name:'F‑dur',tonic:3,sign:-1,on:[6]},D:{name:'D-dur',tonic:1,sign:1,on:[3,0]},Bb:{name:'B♭-dur',tonic:6,sign:-1,on:[6,2]},
  Am:{name:'A-mol',tonic:5,sign:0,on:[]},Em:{name:'E-mol',tonic:2,sign:1,on:[3]},Dm:{name:'D-mol',tonic:1,sign:-1,on:[6]}};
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
const TAGS={'◂':'for tidligt','▸':'for sent',S:'sluppet for tidligt',Q:'trykket for svagt',K:'skal være kortere',L:'holdt for længe'};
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
// The rhythm of the left hand. Four quarter notes are an Alberti bass: low, high, middle, high.
function backing(len,lv){return lv==1?[len]:lv<4?(len==8?[4,4]:[6]):lv==6?pick(len==8?[[4,4],[8]]:[[6],[2,4]]):pick(len==8?[[2,2,2,2],[2,2,2,2],[4,4],[4,2,2],[2,2,4]]:[[2,2,2],[2,2,2],[4,2]])}
/* Which keys the left hand presses. Up to stage 3 the lowest note of the chord and its fifth or third. From stage 4 a broken
   chord under a hand that hardly moves, and at stage 6 whole chords, or a low note first and the rest of the chord after it. */
function comping(lv,way,tonic,lo,hi){
  const has=(d,c)=>[0,2,4].includes(((d-tonic-c)%7+7)%7), root=(d,c)=>!(((d-tonic-c)%7+7)%7), base=span(17,23).find(d=>root(d,0)), split=way.length>1&&(way[0]==2||Math.random()<.4);
  const home=span(lo,hi).filter(d=>root(d,0)).sort((a,b)=>Math.abs(a-21)-Math.abs(b-21))[0]??lo;
  let p=null; // the key pressed last, so the early stages never leap far
  return (c,k,n,long,end)=>{
    if(lv<4){
      if(end)return [home];
      const a=span(lo,hi).filter(d=>has(d,c)).sort((x,y)=>root(y,c)-root(x,c)||Math.abs(x-home)-Math.abs(y-home)), first=k?p:a.find(d=>p==null||Math.abs(d-p)<=4)??a[0];
      return [p=k?a.filter(d=>d!=first&&Math.abs(d-first)<=4).sort((x,y)=>Math.abs(y-first)-Math.abs(x-first))[0]??first:first];
    }
    if(lv==6){const d=span(17,23).find(d=>root(d,c));return long||!split?[d,d+2,d+4]:k?[d+2,d+4]:[d]}
    if(end)return [base];
    const low=span(17,22).filter(d=>has(d,c)).sort((x,y)=>Math.abs(x-base)-Math.abs(y-base)||root(y,c)-root(x,c))[0], v=span(low,low+5).filter(d=>has(d,c));
    return [long?v[0]:v[n==4?[0,2,1,2][k]:n==3?k:k?2:0]];
  };
}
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
  ode:{name:'Ode til glæden',top:'2:2 2:2 3:2 4:2|4:2 3:2 2:2 1:2|0:2 0:2 1:2 2:2|2:3 1:1 1:4|2:2 2:2 3:2 4:2|4:2 3:2 2:2 1:2|0:2 0:2 1:2 2:2|1:3 0:1 0:4',low:'0|4|0|0 4|0|4|0|4 0'},
  star:{name:'Twinkle, Twinkle',top:'0:2 0:2 4:2 4:2|5:2 5:2 4:4|3:2 3:2 2:2 2:2|1:2 1:2 0:4|4:2 4:2 3:2 3:2|2:2 2:2 1:4|4:2 4:2 3:2 3:2|2:2 2:2 1:4|0:2 0:2 4:2 4:2|5:2 5:2 4:4|3:2 3:2 2:2 2:2|1:2 1:2 0:4',low:'0|3 0|3 0|4 0|0 3|0 4|0 3|0 4|0|3 0|3 0|4 0'},
  bells:{name:'Bjældeklang',top:'2:2 2:2 2:4|2:2 2:2 2:4|2:2 4:2 0:3 1:1|2:8|3:2 3:2 3:3 3:1|3:2 2:2 2:2 2:1 2:1|2:2 1:2 1:2 2:2|1:4 4:4|2:2 2:2 2:4|2:2 2:2 2:4|2:2 4:2 0:3 1:1|2:8|3:2 3:2 3:3 3:1|3:2 2:2 2:2 2:1 2:1|4:2 4:2 3:2 1:2|0:8',low:'0|0|0|0|3|0|4|4|0|0|0|0|3|0|4|0'}
};
/* How a random piece is built. A pattern of one bar comes again, often moved up or down (a sequence). Four bars make a phrase.
   A phrase ends open, like a question, or at home, like an answer, and whole phrases come back. ! means it ends at home. */
const FORM={4:'A!',8:'A A!',12:'A B A!',16:'A A! B A!',20:'A A! B C A!',24:'A A! B C! D A!'};
function motif(len,lv,size){
  const beat=rhythm(len,lv), n=beat.filter(x=>x>0).length, dir=pick([1,-1]), turn=pick([n,n,Math.ceil(n/2)]), steps=[];
  for(let i=1;i<n;i++)steps.push(i<turn?dir:-dir);
  if(lv>1&&steps.length){const i=Math.floor(Math.random()*steps.length);steps[i]*=lv>3&&Math.random()<.3?3:2}
  if(steps.length>2&&Math.random()<.25)steps[0]=0; // a note said twice
  const shape=[0];for(const s of steps)shape.push(shape[shape.length-1]+s);
  return Math.max(...shape)-Math.min(...shape)<=size?{beat,shape}:null;
}
/* The chords under a phrase, one for each bar, as steps of the scale: 0 is the home chord, 3 and 4 the fourth and fifth.
   first = bars 1 to 3 of the main phrase, other = the same for the phrases in between, half = bar 4 when the phrase
   ends open, close = bar 3 when it ends at home. */
const PROG={major:{first:[[0,3,0],[0,5,3],[0,0,3],[0,4,0],[0,5,1],[0,3,1]],other:[[5,3,0],[3,0,1],[3,0,3],[5,5,3],[4,0,3],[5,1,0]],half:[4],close:[4,3]},
  minor:{first:[[0,5,2],[0,3,0],[0,6,5],[0,0,3],[0,5,3]],other:[[5,2,6],[3,0,5],[2,6,0],[5,3,0]],half:[4,6],close:[4,6]}};
const progOf=key=>PROG[/minor/.test(key.name)?'minor':'major'];
/* How badly a bar of melody sits on a chord. The first note has to belong to it, and the other strong or long notes should. */
function rub(beat,d,c,len,tonic){
  let at=0,i=0,bad=0;
  for(const x of beat){if(x>0){const s=((d[i++]-tonic-c)%7+7)%7;if(![0,2,4].includes(s))bad+=!at?4:len==8&&at==4||x>2?1:0}at+=Math.abs(x)}
  return bad;
}
function tuneful(h,lv,key,bars,len){
  const [lo,hi]=rangeOf(h,lv), all=span(lo,hi), leap=[,1,2,2,4,4,4][lv], deg=d=>((d-key.tonic)%7+7)%7, homes=all.filter(d=>!deg(d)), fits=(m,d)=>m.shape.every(s=>d+s>=lo&&d+s<=hi), last=a=>a[a.length-1];
  const go=(n,p,home)=>{const out=[];for(let i=0;i<n;i++){const c=all.filter(d=>Math.abs(d-p)<=leap&&Math.abs(d-home)<=leap*(n-i)), mv=c.filter(d=>d!=p&&(i<n-1||d!=home)), st=mv.filter(d=>Math.abs(d-p)==1);if(!c.length)return null;out.push(p=pick(st.length&&Math.random()<.7?st:mv.length?mv:c))}return out};
  const prog=progOf(key), sits=(b,d,c)=>rub(b.beat,d,c,len,key.tonic);
  const phrase=(home,main,slack)=>{ // three bars that can be followed by either ending
    const a=motif(len,lv,hi-lo), c=Math.random()<.5?motif(len,lv,hi-lo):a;if(!a||!c)return null;
    const s0=pick(all.filter(d=>[0,2,4].includes(deg(d))&&fits(a,d))||[]);if(s0==null)return null;
    const one=a.shape.map(s=>s0+s), next=all.filter(d=>fits(a,d)&&Math.abs(d-s0)<=3&&Math.abs(d-last(one))<=leap);if(!next.length)return null;
    const moved=next.filter(d=>d!=s0), s1=pick(moved.length&&Math.random()<.75?moved:next), two=a.shape.map(s=>s1+s);
    const s2=pick(all.filter(d=>fits(c,d)&&Math.abs(d-last(two))<=leap));if(s2==null)return null;
    const three=c.shape.map(s=>s2+s), open=pick(all.filter(d=>[1,4].includes(deg(d))&&Math.abs(d-last(three))<=leap&&Math.abs(d-home)<6)), close=Math.abs(last(three)-home)<=leap&&last(three)!=home?three:go(three.length,last(two),home);
    if(open==null||!close)return null;
    // the chords that carry this melody best, or no phrase at all if none of them do
    const half=pick(prog.half.filter(c=>!sits({beat:[len]},[open],c))||[]);if(half==null)return null;
    let best=slack+1, ch=null;
    for(const [x,y,z] of prog[main?'first':'other'])for(const e of prog.close){const s=sits(a,one,x)+sits(a,two,y)+sits(c,three,z)+sits(c,close,e)+(e!=prog.close[0]?.3:0)+Math.random()*.6;if(s<best){best=s;ch={open:[x,y,z,half],home:[x,y,e,0]}}}
    if(!ch)return null;
    return {beats:[a.beat,a.beat,c.beat],one,two,three,open,close,shift:s1-s0,home,ch};
  };
  for(let tries=0;tries<400;tries++){
    const home=pick(homes), made={}, out=[];let p=null, ok=true;
    const form=FORM[bars].split(' '), near=(a,b)=>Math.abs(a-b)<=leap;
    for(const [i,f] of form.entries()){
      const after=form[i+1]&&form[i+1][0], fits=x=>x&&(p==null||near(x.one[0],p))&&(f[1]=='!'||!after||after!=f[0]&&!made[after]||near((after==f[0]?x:made[after]).one[0],x.open));
      let x=made[f[0]];if(!x)for(let k=0;k<400&&!fits(x);k++)x=phrase(home,f[0]=='A',k<250?1:3);
      made[f[0]]=x;if(!fits(x)){ok=false;break}
      const end=f[1]=='!';[x.one,x.two,end?x.close:x.three].forEach((d,i)=>out.push({beat:x.beats[i],d,c:x.ch[end?'home':'open'][i]}));
      p=end?home:x.open;out.push({beat:lv>3&&out.length<bars-1&&Math.random()<.4?[len-2,-2]:[len],d:[p],c:x.ch[end?'home':'open'][3]});
    }
    if(ok)return {bars:out,shift:made.A.shift,again:bars>4?FORM[bars].split(' ').lastIndexOf('A!')*4:0};
  }
  return null;
}
function setTune(k){
  const T=TUNES[k], hands=$('hands').value=='B'?['R','L']:[$('hands').value=='T'?'R':$('hands').value], notes=[];
  const lay=(h,rows)=>rows.forEach((row,bar)=>{let u=0;for(const [d,len] of row){notes.push({h,bar,at:u,t:bar*4+u/2,u:len,rest:false,st:'',alt:0,d:(h=='R'?28:21)+d});u+=len}});
  const top=T.top.split('|').map(b=>b.split(' ').map(x=>x.split(':').map(Number))), low=T.low.split('|').map(b=>b.split(' ').map((x,_,a)=>[+x,8/a.length]));
  lay(hands[0],top);if(hands[1])lay('L',low);
  notes.sort((a,b)=>a.t-b.t);
  P={key:KEYS.C,hands,per:4,bars:top.length,len:8,notes,real:notes,title:T.name};if($('hands').value=='T')turns(notes,21,26);
}
/* The hands take turns, two bars each: the left hand plays its bars one or two octaves lower. False if some bar is out of its reach. */
function turns(ns,lo,hi){
  P.turns=1;P.hands=['R','L'];
  for(let b=2;b<P.bars;b++)if(b%4>1){
    const x=ns.filter(n=>n.bar==b), down=[7,14].find(o=>x.every(n=>n.rest||n.d-o>=lo&&n.d-o<=hi));
    if(!down)return false;for(const n of x){n.h='L';if(!n.rest)n.d-=down}
  }
  return true;
}
// Rhythm only: one line, and any key will do.
function setRhythm(){
  const lv=+$('lv').value, per=+$('meter').value, bars=+$('bars').value, len=per*2, notes=[];
  for(let bar=0;bar<bars;bar++){let u=0;for(const x of bar==bars-1?[len]:rhythm(len,lv)){notes.push({h:'R',bar,at:u,t:bar*per+u/2,u:Math.abs(x),rest:x<0,st:'',alt:0,d:34,tap:1});u+=Math.abs(x)}}
  P={key:KEYS.C,hands:['R'],per,bars,len,notes,real:notes.filter(n=>!n.rest),tap:1,title:'Kun rytme'};
}
// Both hands on one key cannot be played, so such a piece is written again.
const clash=()=>P.real.some(a=>a.h=='R'&&P.real.some(b=>b.h=='L'&&b.d==a.d&&a.t<b.t+b.u/2&&b.t<a.t+a.u/2));
function compose(){const k=$('tune').value;if(k=='rhythm')return setRhythm();if(TUNES[k])return setTune(k);let i=0;let ok;do ok=write();while((clash()||!ok)&&++i<200)}
function write(){
  const lv=+$('lv').value, hands=$('hands').value=='B'?['R','L']:[$('hands').value=='T'?'R':$('hands').value], per=+$('meter').value, bars=+$('bars').value, len=per*2, notes=[], key=KEYS[$('scale').value]||KEYS[lv<5?'C':lv==5?pick(['G','F']):pick(['C','G','F','D','Bb'])];
  const lay=(h,f)=>{const v=[];for(let b=0;b<bars;b++){let u=0;for(const x of b==bars-1?[len]:f(len,lv,b)){v.push({h,bar:b,at:u,t:b*per+u/2,u:Math.abs(x),rest:x<0,st:''});u+=Math.abs(x)}}notes.push(...v);return v.filter(n=>!n.rest)};
  const made=tuneful(hands[0],lv,key,bars,len), beats=made&&made.bars.map(b=>b.beat);
  const lead=made?lay(hands[0],(l,v,b)=>beats[b]):lay(hands[0],rhythm), line=made?made.bars.flatMap(b=>b.d):melody(lead.length,hands[0],lv,key.tonic), stack=(n,...up)=>{for(const i of up)notes.push({...n,d:n.d+i,extra:1})};
  lead.forEach((n,i)=>n.d=line[i]);
  const take=$('hands').value=='T';let ok=true;if(take){P={bars};ok=turns(notes,...rangeOf('L',lv))}
  if(hands[1]){
    // One way of playing through the whole piece, and a long note where a phrase takes a breath.
    const chords=made?made.bars.map(b=>b.c):span(0,bars-1).map(b=>{const ns=lead.filter(n=>n.bar==b);return b==bars-1?0:[0,3,4].map(c=>[c,rub(ns.map(n=>n.u),ns.map(n=>n.d),c,len,key.tonic)]).sort((a,b)=>a[1]-b[1])[0][0]});
    const way=backing(len,lv), low=lay('L',(l,v,b)=>b%4==3?[len]:way), [lo,hi]=rangeOf('L',lv), play=comping(lv,way,key.tonic,lo,hi);
    low.forEach(n=>{const k=low.filter(x=>x.bar==n.bar&&x.t<n.t).length, d=play(chords[n.bar],k,way.length,n.u==len,n.bar==bars-1);n.d=d[0];stack(n,...d.slice(1).map(x=>x-d[0]))});
    P={chords};
  }else if(lv==6)lead.forEach(n=>{if(n.u>3&&n.d-2>=RANGE[n.h][lv][0])stack(n,-2)}); // thirds on long notes
  for(const n of notes)n.alt=key.on.includes(n.d%7)?key.sign:0;
  if(hands[1]){
    const [lo,hi]=rangeOf('L',lv), alt=d=>key.on.includes(d%7)?key.sign:0, harsh=(d,t)=>lead.some(r=>r.t==t&&[1,11].includes(Math.abs(midiD(r.d)+r.alt-midiD(d)-alt(d))%12));
    for(const x of notes.filter(n=>n.h=='L'&&!n.rest&&n.bar<bars-1)){
      if(!harsh(x.d,x.t))continue;
      const mates=notes.filter(n=>n!=x&&n.h=='L'&&n.t==x.t&&!n.rest);
      if(mates.length){notes.splice(notes.indexOf(x),1);if(!x.extra)delete mates.sort((a,b)=>a.d-b.d)[0].extra;continue} // the rest of the chord is enough
      const near=notes.filter(n=>n.h=='L'&&!n.rest&&!n.extra&&n!=x).sort((a,b)=>Math.abs(a.t-x.t)-Math.abs(b.t-x.t)).slice(0,2), c=P.chords[x.bar];
      const to=span(lo,hi).filter(d=>[0,2,4].includes(((d-key.tonic-c)%7+7)%7)&&!harsh(d,x.t)&&near.every(n=>Math.abs(n.d-d)<=(lv<4?4:7))).sort((a,b)=>Math.abs(a-x.d)-Math.abs(b-x.d))[0];
      if(to!=null){x.d=to;x.alt=alt(to)}
    }
  }
  notes.sort((a,b)=>a.t-b.t);
  P={key,hands:take?['R','L']:hands,per,bars,len,notes,real:notes.filter(n=>!n.rest),made,turns:take,chords:hands[1]?P.chords:made&&made.bars.map(b=>b.c)};
  if(made&&lv>3&&$('expr').checked)express(lead);
  return ok;
}
/* Loud (f) or soft (p) for each phrase of four bars. The pattern in the first two bars is smooth (a slur) or short (dots). */
function express(lead){
  const form=FORM[P.bars].split(' '), touch={};P.dyn=[];P.slurs=[];let v=pick(['p','f']);
  form.forEach((f,i)=>{
    if(i)v=v=='p'?'f':'p';if(P.bars>4||!i)P.dyn.push({bar:i*4,v});
    const kind=touch[f[0]]=touch[f[0]]||(i?pick(['slur','dots','']):pick(['slur','dots']));
    for(const bar of [i*4,i*4+1]){
      const ns=lead.filter(n=>n.bar==bar);
      const runs=[];ns.forEach((n,j)=>{const l=ns[j-1];if(l&&l.at+l.u==n.at)runs[runs.length-1].push(n);else runs.push([n])}); // a slur never goes over a rest
      const long=runs.filter(x=>x.length>1);
      if(kind=='slur')for(const x of long){P.slurs.push([x[0],x[x.length-1]]);x.slice(0,-1).forEach(n=>n.smooth=1)}
      if(kind=='dots'||kind=='slur'&&!long.length)ns.filter(n=>n.u<=2).forEach(n=>n.dot=1);
    }
  });
  for(const n of P.notes)n.loud=P.dyn.filter(d=>d.bar<=n.bar).pop().v;
}
// What the signs mean, only the ones in this piece
function signs(){
  if(!P.dyn)return '';const a=['<i>f</i> er kraftigt','<i>p</i> er svagt'].filter((_,i)=>P.dyn.some(d=>d.v=='fp'[i]));
  if(P.slurs.length)a.push('en bue betyder sammenhængende, uden hul mellem noderne');if(P.notes.some(n=>n.dot))a.push('en prik over eller under en node betyder kort');
  return `<small class="signs">${a.join(', ')}.</small>`;
}
// What to look for before playing
// The first two stages say it. After that it is a question, and the answer comes after the piece.
function pattern(after){
  const m=P&&P.made;if(!m)return '';const s=m.shift, a=Math.abs(s);
  if(!after&&+$('lv').value>2)return '<span><b>Led efter et mønster:</b> Hvad sker der i takt 2? Du får svaret efter stykket.</span>'+signs();
  return `<span><b>${after?'Mønsteret':'Læg mærke til mønsteret'}:</b> Takt 2 er takt 1 ${s?`flyttet ${a} ${'trin'} ${s>0?'op':'ned'}`:'igen'}${m.again?`, og takt ${m.again+1} og ${m.again+2} er takt 1 og 2 igen`:''}.</span>`;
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
      for(const h of shown)if(!P.notes.some(n=>n.h==h&&n.bar==bar)){const a=start+i*bw, y=oy+btm(h,S,both)-3*S;s+=`<rect class="rest" x="${(a+e)/2-.6*S}" y="${y}" width="${1.2*S}" height="${.55*S}" fill="currentColor"/>`} // a whole bar of rest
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
    s+=`<g data-i="${i}" data-b="${n.bar}" class="${n.st}${n.tag?' off':''}${n.bar<+$('from').value-1||n.bar>=+$('to').value?' out':''}">${noteSvg(secret()?{...n,st:'',tag:null}:n,x,b,S,beam)}</g>`;
  });
  const upOf=n=>{const bt=staffOf(n.h).bottom, m=n.u==1&&P.notes.find(o=>o!=n&&!o.rest&&o.u==1&&o.h==n.h&&o.bar==n.bar&&Math.floor(o.at/2)==Math.floor(n.at/2));return (m?(n.d+m.d)/2:n.d)-bt<4}, Y=n=>B(n)-(n.d-staffOf(n.h).bottom)*S/2, off=n=>n.bar<+$('from').value-1||n.bar>=+$('to').value?' class="out"':'';
  for(const n of P.notes)if(n.dot)s+=`<g data-b="${n.bar}"${off(n)}><circle class="stacc" cx="${X(n)+.59*S}" cy="${Y(n)+(upOf(n)?1:-1)*S*((n.d-staffOf(n.h).bottom)%2?1:1.35)}" r="${.2*S}" fill="currentColor"/></g>`;
  const lifted=new Set(), arcs=[];
  for(const [a,z] of P.slurs||[]){
    const ns=P.notes.filter(n=>!n.rest&&n.h==a.h&&n.bar==a.bar&&n.at>=a.at&&n.at<=z.at), under=ns.every(upOf), k=under?1:-1, edge=n=>Y(n)+k*(under||!upOf(n)?.95:3.9)*S, x1=X(a)+.6*S, x2=X(z)+.6*S, y1=edge(a), y2=edge(z);
    const far=(under?Math.max:Math.min)(...ns.map(edge)), cy=Math.abs(far-(y1+y2)/2)*k*2+(y1+y2)/2+k*1.3*S;if(!under)lifted.add(a);
    arcs.push({h:a.h,bar:a.bar,k,x1,x2,at:x=>{const p=(x-x1)/(x2-x1);return (1-p)**2*y1+2*p*(1-p)*cy+p*p*y2}});
    s+=`<g data-b="${a.bar}"${off(a)}><path class="slur" d="M${x1} ${y1}Q${(x1+x2)/2} ${cy} ${x2} ${y2}Q${(x1+x2)/2} ${cy+k*.45*S} ${x1} ${y1}Z" fill="currentColor"/></g>`;
  }
  for(const d of P.dyn||[]){const at=P.place[d.bar];s+=`<g data-b="${d.bar}" class="dyn">${glyph(G[d.v],at.x,at.row*R+btm('R',S,both)+4.2*S,S)}</g>`}
  // Fingers stand over the right hand and under the left, clear of stems, beams, slurs, dots and corrections
  const every=$('fingall').checked&&!P.tap, set=every?P.hands.flatMap(h=>{const st=starts().find(x=>x.h==h), ns=P.real.filter(n=>n.h==h&&n.bar>=+$('from').value-1&&n.bar<+$('to').value);return fingersFor(ns,h,st&&st.fingers).map(({ns,f})=>({h,first:ns,fingers:f}))}):$('fing').checked?starts():[];
  for(const {h,first,fingers} of set){
    const a=first[0], bt=staffOf(h).bottom, x=X(a)+.6*S, b=B(a), ys=first.map(Y), one=first.length<2, up=one?upOf(a):first.reduce((s,n)=>s+n.d-bt,0)/first.length<4;
    const mate=one&&a.u==1&&P.notes.find(o=>o!=a&&!o.rest&&o.u==1&&o.h==h&&o.bar==a.bar&&Math.floor(o.at/2)==Math.floor(a.at/2)), long=a.u==8?.5:0, tip=up?(mate?Math.min(Y(a),Y(mate))-3.2*S:Math.min(...ys)-(long||3.5)*S):mate?Math.max(Y(a),Y(mate))+3.2*S:Math.max(...ys)+(long||3.5)*S;
    const over=h=='R', word=P.was&&!run&&one&&first.some(n=>n.tag||n.st=='miss');
    const free=over!=up; // the side without the stem, where a dot or a correction can stand
    const more=(free&&a.dot?1.1:0)+(free&&word?1.7:0);
    let y=over?Math.min(b-4*S,up?tip:Math.min(...ys)-.5*S)-(.6+more)*S:Math.max(b,up?Math.max(...ys)+.5*S:tip)+(1.7+more)*S;
    const half=(one?.45:1.1)*S;for(const c of arcs)if(c.h==h&&c.bar==a.bar&&c.k==(over?-1:1))for(const q of [x-half,x,x+half])if(q>=c.x1&&q<=c.x2)y=over?Math.min(y,c.at(q)-.45*S):Math.max(y,c.at(q)+1.6*S);
    s+=`<text class="finger" data-b="${a.bar}" x="${x}" y="${y}" style="font-size:${(every?one?1.5:1.25:1.6)*S}px">${fingers.join(one?'':' ')}</text>`;
  }
  box.innerHTML=`<svg height="${rows*R}" role="img" aria-label="${P.title?P.title+', ':''}${P.bars} takters musik i ${P.key.name}, ${P.per}/4">${s}${(!run||$('tell').checked)?(P.wrongs||[]).map(stray).join(''):''}<path class="cur" id="cursor" d=""/></svg>`;$('score').tabIndex=P.was&&!run?0:-1;$('score').classList.toggle('done',!!P.was&&!run);
  {const used=P.was&&!run?Object.keys(TAGS).filter(x=>P.notes.some(n=>n.tag==x)):[];$('meant').hidden=!used.length;$('meant').innerHTML=used.map(x=>`<span><b>${x}</b> ${TAGS[x]}</span>`).join('')}
}
/* ---------- A finger for every note ----------
   The cheapest way through the notes of one hand, by the usual rules: stay in one place as long as you can, pass the thumb under
   (or a finger over it) on a neighbouring key, no thumb or little finger on a black key if it can be helped, and move the hand at a rest, after a long note or at a leap.
   The left hand is the right hand seen in a mirror, so its notes are counted downwards. Gives a list of {ns:[notes from low to high], f:[fingers]}. */
const GRIPS={1:[[1],[2],[3],[4],[5]],2:[[1,2],[1,3],[1,4],[1,5],[2,3],[2,4],[2,5],[3,4],[3,5],[4,5]],3:[[1,2,3],[1,2,4],[1,2,5],[1,3,4],[1,3,5],[1,4,5],[2,3,4],[2,3,5],[2,4,5],[3,4,5]]};
function fingersFor(ns,h,begin){
  const m=h=='L'?-1:1, groups=[];
  for(const n of ns.slice().sort((a,b)=>a.t-b.t||m*(a.d-b.d))){const g=groups[groups.length-1];if(g&&g[0].t==n.t){if(g.length<3)g.push(n)}else groups.push([n])}
  const grip=(g,f)=>{let c=0;g.forEach((n,i)=>{if(n.alt)c+=f[i]==1?1.6:f[i]==5?.6:0;if(f[i]==4)c+=.05;if(i){const wide=m*(n.d-g[i-1].d)-(f[i]-f[i-1]);c+=wide>0?(f[i-1]==1?.9*wide:1.9*wide*wide):-1.5*wide}});return c};
  const move=(a,f,b,e)=>{
    const rest=b[0].t-a[0].t>a[0].u/2+.01||a[0].u>=6;let c;
    if(a.length>1||b.length>1){const at=(g,q)=>g.reduce((s,n,i)=>s+m*n.d-q[i],0)/g.length;c=Math.min(3.5,.8*Math.abs(at(a,f)-at(b,e)))}
    else{
      const D=m*(b[0].d-a[0].d), F=e[0]-f[0], A=Math.abs(D), leap=A>=4?2.6+.1*A:5;
      if(!D)c=F?1.5:0;
      else if(!F)c=3+.3*A;
      else if(D>0==F>0){const x=A-Math.abs(F), thumb=f[0]==1||e[0]==1;c=x>0?(thumb?.55*x:x+.6*x*x):-.9*x}
      else{const under=D>0?e[0]==1&&f[0]<5:f[0]==1&&e[0]<5, high=D>0?f[0]:e[0];c=under?1.2+(A-1)*3+(high==2?.6:high==4?.1:0)+((D>0?b:a)[0].alt?1.5:0):7}
      c=Math.min(c,leap);
    }
    return rest?c*.35:c;
  };
  let was=null;const back=[];
  groups.forEach((g,i)=>{
    const all=GRIPS[g.length], now=all.map(f=>{const own=grip(g,f)+(!i&&begin&&begin.length==f.length&&begin.join()!=f.join()?6:0);if(!i)return [own,-1];
      let best=[1e9,0];was.forEach(([c],j)=>{const v=c+move(groups[i-1],GRIPS[groups[i-1].length][j],g,f);if(v<best[0]-1e-9)best=[v,j]});return [best[0]+own,best[1]]});
    back.push(now);was=now;
  });
  let j=was?was.reduce((b,x,i)=>x[0]<was[b][0]-1e-9?i:b,0):0;const out=[];
  for(let i=groups.length-1;i>=0;i--){const f=GRIPS[groups[i].length][j];out.unshift(h=='L'?{ns:groups[i].slice().reverse(),f:f.slice().reverse()}:{ns:groups[i],f});j=back[i][j][1]}
  return out;
}
/* The finger to start with in each hand: the hand is placed over the first notes it can reach without moving.
   1 is the thumb. The right hand puts the thumb on the lowest of them, the left hand on the highest. */
function starts(){
  if(P.tap)return [];
  return P.hands.map(h=>{
    const notes=P.real.filter(n=>n.h==h&&n.bar>=+$('from').value-1);if(!notes.length)return null;const first=notes.filter(n=>n.t==notes[0].t).sort((a,b)=>a.d-b.d);
    if(first.length>1){const f=first.length==2?[1,3]:[1,3,5];return {h,first,fingers:h=='R'?f:f.slice().reverse()}}
    const n=first[0], lv=+$('lv').value;
    let lo=n.d, hi=n.d;
    if(!P.title&&lv<3)[lo,hi]=rangeOf(h,lv);
    else for(const x of notes){const a=Math.min(lo,x.d), b=Math.max(hi,x.d);if(b-a>4)break;lo=a;hi=b}
    const thumb=notes.find(x=>x.d==(h=='R'?lo:hi));
    if((P.title||lv>2)&&thumb&&thumb.alt&&(h=='R'?n.d-lo:hi-n.d)<4)h=='R'?lo--:hi++; // no thumb on a black key
    return {h,first,fingers:[h=='R'?n.d-lo+1:hi-n.d+1]};
  }).filter(Boolean);
}
const fingerText=()=>starts().map(s=>`${s.h=='R'?'Højre':'Venstre'} hånd: finger${''} ${s.fingers.join(', ')} på ${s.first.map(nameN).join(', ')}.`).join(' ')+' Finger 1 er tommelfingeren.';
const signText=()=>P.key.on.length?`, så hvert ${P.key.on.map(d=>N[d]).join(' og ')} har ${P.key.sign>0?'kryds':'b'}`:'';
// Misses wait until the next key press: if the player has left, they are dropped instead of counted.
const settle=()=>{for(const n of run.gone.splice(0)){touch();log(n.h,n.d,n.alt,false)}};
const secret=()=>!!run&&run.kind=='play'&&!$('tell').checked; // right and wrong are kept until the end
function mark(n,st){n.st=st;if(st=='miss'){if(run.used)run.gone.push(n)}else{touch();log(n.h,n.d,n.alt,!n.slip)}const g=document.querySelector(`#score [data-i="${P.notes.indexOf(n)}"]`);if(run.kind=='play')run.sure=st=='hit'&&!n.tag?(run.sure||0)+1:0;if(g)g.setAttribute('class',st+(n.tag?' off':''))}
const ready=()=>P.tap?'Kun rytmen: tryk på en hvilken som helst tangent':P.title||P.key.name;
// Everything there is to know before playing. It is folded away behind Read more.
const about=()=>`<span>${P.tap?'Kun rytmen. Tryk på en hvilken som helst tangent i takt med noderne. Tryk på Start, så tælles der én takt for.':`${P.title||P.key.name}${signText()}. ${$('fingall').checked?'De blå tal er fingre, 1 er tommelfingeren.':$('fing').checked?(innerWidth<700?'De blå tal er fingre, 1 er tommelfingeren.':fingerText())+' Tryk på':'Kig stykket igennem, og tryk så på'} Start${$('pace').value=='wait'?'. Det venter på dig ved hver node.':' for at få én takts indtælling.'}`}</span>`+(P.turns?'<span>Hænderne skiftes, to takter ad gangen.</span>':'')+(document.body.classList.contains('bykeys')?'<span>På dit klaver er midter-C Start, D er Nyt stykke, og E er Hør stykket.</span>':'')+pattern();
function newPiece(){noteShut();halt();$('report').textContent='';if(dealt){P=dealt;dealt=null}else for(let k=0;k<25;k++){compose();if(lively())break}
  for(const i of ['from','to'])$(i).innerHTML=span(1,P.bars).map(b=>`<option>${b}</option>`).join('');
  $('from').value=1;$('to').value=P.bars;engrave();tell('smsg',ready());$('report').innerHTML=about();rows()}
/* After a whole piece: ready for more, once again, or slower. Three good pieces out of the last five at a stage open the next one. */
const PATH='nodetraener-path';
let nextStep=null;
const GOOD=3;
// On a small screen the page may be scrolled down when the piece ends
function toResult(){
  const m=document.querySelector('main').getBoundingClientRect(), a=$('smsg').getBoundingClientRect(), z=($('next').hidden?$('tip'):$('next')).getBoundingClientRect();
  const el=document.querySelector('main'), need=Math.max(0,z.bottom-m.top+el.scrollTop-el.clientHeight+10); // where the box ends when the page is at the top
  if(z.top<Math.max(m.top,a.bottom-2)||z.bottom>m.bottom)el.scrollTo({top:need,behavior:still.matches?'auto':'smooth'});
}
function advise(k,hit,off){
  const all=P.seg, box=$('next'), lv=+$('lv').value, bpm=+$('bpm').value, set=(id,v)=>{$(id).value=v;$(id).dispatchEvent(new Event(id=='bpm'?'input':'change'))};
  if(k.kind!='play'||!k.used||$('again').checked||all.length<P.real.length)return;
  const right=all.filter(n=>n.st=='hit'&&!n.slip).length/all.length, neat=hit?1-off/hit:0, good=right>=.9&&neat>=.8, weak=right<.7||neat<.5, free=!P.title||P.tap, both=P.hands.length>1&&!P.turns, id=(P.tap?'T':P.turns?'turns':P.hands.join(''))+lv;
  const fresh=!P.known;P.known=true; // only the first try at a piece shows how well you read
  let past={};try{past=JSON.parse(localStorage.getItem(PATH))||{}}catch{}
  const say=(text,label,f)=>{box.firstElementChild.textContent=text;box.lastElementChild.textContent=label;nextStep=f;box.hidden=false};
  const tempo=v=>()=>{set('bpm',v);idle()}, again=()=>$('play').click(), stage=v=>()=>set('lv',v), name=v=>$('lv').options[v-1].textContent.replace('. ',': ');
  if(free&&fresh){past[id]=[...(Array.isArray(past[id])?past[id]:[]),good&&bpm>=60?1:0].slice(-5);try{localStorage.setItem(PATH,JSON.stringify(past))}catch{}}
  const slow=Math.max(40,Math.round(bpm*.8/2)*2);
  if(weak){
    const why=right<.7?'Mange noder smuttede.':'Du fandt noderne, men de falder ikke i takten endnu.';
    if(slow<bpm)return say(`${why} Tag det samme stykke langsommere.`,`Sæt til ${slow} BPM`,tempo(slow));
    if(free&&!P.tap&&rating().show){const s=nextPlan();if(s.lv<lv)return say(`${why} Dit næste skridt er ${stageName(s.lv)}, ${handName(s.h)}, ${s.bpm} BPM.`,'Gå dertil',()=>goPlan(s))}
    else if(free&&lv>1)return say(`${why} Niveauet før er god øvelse lige nu.`,`Gå til niveau ${name(lv-1)}`,()=>{delete past[id.slice(0,-1)+(lv-1)];store.write(PATH,past);set('lv',lv-1)});
    return say(`${why} Hør stykket først, og prøv så igen.`,'Hør stykket',()=>$('listen').click());
  }
  const top=bpm>=+$('bpm').max, faster=(text)=>top?say('Godt spillet, og i det højeste tempo! Tag et nyt stykke.','Nyt stykke',()=>newPiece()):say(text,`Sæt til ${Math.min(+$('bpm').max,bpm+10)} BPM`,tempo(Math.min(+$('bpm').max,bpm+10)));
  if(!good)return say(right<.9?'Næsten! Tag det samme stykke én gang til.':'Noderne er rigtige. Spil det en gang til, og lyt efter slaget.','Spil det igen',again);
  if(free&&!P.tap&&fresh&&rating().show)return planAfter(say);
  if(bpm<60)return say('Godt læst! Nu det samme stykke lidt hurtigere.',`Sæt til ${Math.min(60,bpm+10)} BPM`,tempo(Math.min(60,bpm+10)));
  if(!free)return !both?say('Godt spillet! Prøv melodien med begge hænder.','Begge hænder',()=>set('hands','B')):faster('Godt spillet! Prøv det lidt hurtigere.');
  if(!fresh)return say('Godt spillet! Kun første forsøg på et stykke viser, hvor godt du læser, så tag et nyt.','Nyt stykke',()=>newPiece());
  const winsOf=k=>(Array.isArray(past[k])?past[k]:[]).reduce((a,b)=>a+b,0), wins=winsOf(id);
  if(wins<GOOD-1)return say('Godt læst! To til af samme slags, så kan du gå videre.','Nyt stykke',()=>newPiece());
  if(wins<GOOD)return say(lv<6?`Godt læst! Ét til af samme slags${P.tap||both?`, så er du klar til niveau ${lv+1}`:', så er du klar til at gå videre'}.`:'Godt læst! En gang til med nye noder.','Nyt stykke',()=>newPiece());
  if(!P.tap&&!both){ // one hand is won: the other one, then taking turns, then both, before the next stage
    const o=P.hands[0]=='R'?'L':'R';
    if(!P.turns&&winsOf(o+lv)<GOOD&&winsOf('turns'+lv)<GOOD&&winsOf('RL'+lv)<GOOD)return say(`Du læser dette niveau godt med ${o=='L'?'højre':'venstre'} hånd. Nu ${o=='L'?'venstre':'højre'} hånd.`,o=='L'?'Venstre hånd':'Højre hånd',()=>set('hands',o));
    if(!P.turns&&winsOf('turns'+lv)<GOOD&&winsOf('RL'+lv)<GOOD)return say('Du læser dette niveau godt med hver hånd. Lad nu hænderne spille på skift.','På skift',()=>set('hands','T'));
    if(winsOf('RL'+lv)<GOOD)return say('Du læser dette niveau godt med hver hånd. Nu begge sammen.','Begge hænder',()=>set('hands','B'));
  }
  if(lv<6){const turn=!P.tap&&winsOf('RL'+(lv+1))<GOOD;return say(`Du er klar til niveau ${name(lv+1)}.`+(turn?' Begynd med hænderne på skift.':''),`Gå til niveau ${lv+1}`,()=>{if(turn)$('hands').value='T';set('lv',lv+1)})}
  faster('Du læser det højeste niveau godt. Prøv hurtigere.');
}
$('next').lastElementChild.addEventListener('click',()=>{const f=nextStep;$('next').hidden=true;if(f)f()});
function buttons(){
  $('next').hidden=true;
  $('play').textContent=run&&run.kind!='listen'?'Stop':'Start';
  $('listen').textContent=run&&run.kind=='listen'?'■ Stop':'▶ Hør stykket';
}
// While the piece is played for you, the notes that sound are lit in the music and on the keys.
function sounding(b){
  const on=P.seg.filter(n=>n.t<=b&&b<n.t+n.u/2-.08), id=on.map(n=>P.notes.indexOf(n)).join();
  if(id==run.lit)return;
  run.lit=id;clear();document.querySelectorAll('#score .sounds').forEach(g=>g.classList.remove('sounds'));
  for(const n of on){if(!P.tap)light(midiN(n),true);const g=document.querySelector(`#score [data-i="${P.notes.indexOf(n)}"]`);if(g)g.classList.add('sounds')}
}
function halt(){if(run){quiet=now();lastDone=0}if(run)cancelAnimationFrame(run.raf);if(run&&run.kind=='listen'){if(P&&beat()<run.Z-.1)hush();clear();document.querySelectorAll('#score .sounds').forEach(g=>g.classList.remove('sounds'))}run=null;for(const g of document.querySelectorAll('#score [data-b]'))g.style.opacity='';document.body.classList.remove('playing');$('score').classList.remove('secret');$('piece').inert=false;buttons();if($('cursor'))$('cursor').setAttribute('d','')}
/* Stopped before the end: what was played so far is shown with its corrections. Notes after the last key press are left alone,
   because the player had already let go. In the count-in of a repeat, the round before is shown. */
function soFar(first=''){
  const k=run;if(!k||k.kind=='listen')return false;
  if(k.kind=='play'&&!k.used){
    const o=P.old;if(!o)return false;halt();
    P.notes.forEach((n,i)=>Object.assign(n,o.notes[i]));P.wrongs=o.wrongs;P.was=o.was;P.old=null;engrave();tell('smsg',first+o.say);return true;
  }
  if(k.kind=='wait'&&!P.seg.some(n=>n.st||n.slip))return false;
  if(k.kind=='play'){for(const m in k.held){const n=k.held[m], l=heardBeat()-n.on;n.len=l<n.u/2?null:l}for(const n of k.gone)if(!P.wrongs.some(w=>w.aim==n))n.st=''}
  P.was={bpm:k.bpm,wait:k.kind=='wait'};halt();savePiece(k,false);
  const at=P.seg.filter(n=>n.st), hit=at.filter(n=>n.st=='hit'&&!(k.kind=='wait'&&n.slip)).length, q=k.kind=='wait'?null:review();engrave();
  tell('smsg',`${first}${hit} af ${plural(at.length,'note')} rigtige indtil nu${k.wrong?`, ${plural(k.wrong,'wrong '+'key')}`:''}.`);
  $('report').innerHTML=q?howItWent(k,hit,q):SEEIT;if(guide&&guide.find)findStep({w:0});else toResult();return true;
}
const SEEIT='<span><b>Se, hvad der skete:</b> peg på en node i musikken.</span>';
// The lines under Read more on how it went
function howItWent(k,hit,q){
  const used=Object.keys(TAGS).filter(x=>P.notes.some(n=>n.tag==x));
  return !hit&&!k.wrong?'':[
    hit?`<span><b>I takt</b> ${hit-q['◂']-q['▸']} af ${hit}${q['◂']||q['▸']?` (${[q['◂']&&q['◂']+' for tidligt',q['▸']&&q['▸']+' for sent'].filter(Boolean).join(', ')})`:''}</span>`:'',
    hit?`<span><b>Holdt længe nok</b> ${hit-q.S} af ${hit}</span>`:'',
    k.force&&hit?`<span><b>Trykket godt ned</b> ${hit-q.Q} af ${hit}</span>`:'',
    P.seg.some(n=>n.dot&&n.st=='hit')?`<span><b>Kort, hvor der er en prik</b> ${P.seg.filter(n=>n.dot&&n.st=='hit').length-q.K} af ${P.seg.filter(n=>n.dot&&n.st=='hit').length}</span>`:'',
    k.force?louder():'',
    used.length?`<small>${used.map(x=>`${x} = ${TAGS[x]}`).join(', ')}</small>`:'',P.seg.some(n=>n.st=='miss')||k.wrong||used.length?SEEIT:''].join('');
}
function begin(kind,keep){
  P.old=keep&&P.was?{notes:P.notes.map(({st,tag,slip,on,len,vel})=>({st,tag,slip,on,len,vel})),wrongs:P.wrongs,was:P.was,say:$('smsg').textContent}:null;
  if(!keep)$('won').hidden=true;
  noteShut();P.wrongs=[];P.was=null;
  audio();if(kind=='play'&&$('pace').value=='wait'&&!P.tap)kind='wait';
  if(kind!='play')P.known=true;
  const A=(+$('from').value-1)*P.per, Z=+$('to').value*P.per;P.seg=P.real.filter(n=>n.t>=A&&n.t<Z);
  P.notes.forEach(n=>{n.st='';n.tag=null});engrave();document.querySelector('main').scrollTop=0;
  for(const n of P.notes)n.slip=n.timed=0,n.tag=n.on=n.len=n.vel=null;if(!keep)$('report').textContent='';
  run={held:{},force:false,gone:[],quiet:0,used:0,kind,A,Z,pos:A,b0:kind=='play'?A-P.per-.15:A-.15,t0:now(),bpm:+$('bpm').value,click:kind=='play'?A-P.per:A,note:0,wrong:0,early:0,late:0,row:-1};
  document.body.classList.add('playing');$('score').classList.toggle('secret',secret());railShow(false);$('piece').inert=true;tell('smsg',{play:'Gør dig klar',wait:'Tag den tid, du skal bruge',listen:'Lyt, og følg de blå noder'}[kind]);buttons();
  seen=now();seenMode=mode;run.raf=requestAnimationFrame(sightFrame);
}
const beat=()=>run.b0+(now()-run.t0)*run.bpm/60;
// The page glides with the music. at = rows played so far, so 1.5 is halfway through the second row.
const still=matchMedia('(prefers-reduced-motion: reduce)');
function glide(at,V,R){
  const row=Math.floor(at), p=at-row;
  if($('roll').value=='jump'||still.matches){ // as few jumps as possible, and always with the next row in view
    const step=Math.max(1,Math.floor(V/R)-1);if(V>=2*R)return Math.floor(row/step)*step*R;
    return (p>.94?row+1:row)*R;
  }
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
// With "Fades when you play well" the line is gone after eight good notes in a row, and back at the first slip.
const lineSeen=()=>run.kind!='play'||$('line').value!='fade'?1:Math.max(0,Math.min(1,(8-(run.sure||0))/5));
function pointer(b){
  const bar=Math.min(Math.floor(b/P.per),Math.ceil((run?run.Z:b+1)/P.per)-1), p=P.place[bar], x=p.x+(b/P.per-bar)*p.w+.4*P.S, y=p.row*P.R;
  $('cursor').setAttribute('d',`M${x} ${y+2.5*P.S}V${y+P.R-2.5*P.S}`);
  const seen=lineSeen();$('cursor').style.opacity=seen==1?'':.7*seen;
  follow(Math.min(b/(P.per*P.across),Math.ceil(P.bars/P.across)));
}
/* Wait for me: no clock. The line stands at the next notes until they are all pressed, in any order. */
const waiting=()=>{const n=P.seg.find(x=>!x.st);return n?P.seg.filter(x=>!x.st&&x.t==n.t):[]};
function waitFrame(){
  const g=waiting();
  if(!g.length){
    const k=run, n=P.seg.length, clean=P.seg.filter(x=>!x.slip).length;P.was={bpm:k.bpm,wait:true};halt();engrave();$('report').innerHTML=k.wrong?SEEIT:'';
    tell('smsg',`${k.wrong?'':'Perfekt! '}${clean} af ${plural(n,'note')} rigtige i første forsøg${k.wrong?`, ${plural(k.wrong,'wrong '+'key')}`:''}.`,k.wrong?'':'yes');
    if($('again').checked)begin('play',true);
    return;
  }
  run.pos+=(g[0].t-run.pos)*(still.matches||Math.abs(g[0].t-run.pos)<.01?1:.2);pointer(run.pos);
  run.raf=requestAnimationFrame(waitFrame);
}
function pressWait(m){
  const g=waiting(), fit=g.find(x=>midiN(x)==m), svg=document.querySelector('#score svg');if(!g.length)return;
  flash(m,!!fit);
  if(fit){svg.querySelectorAll('.ghost').forEach(e=>e.remove());mark(fit,'hit');tell('smsg','Tag den tid, du skal bruge');return}
  const n=g.reduce((a,x)=>Math.abs(midiN(x)-m)<Math.abs(midiN(a)-m)?x:a), pl=P.place[n.bar], name=N[SEMI.indexOf(m%12)];
  run.wrong++;n.slip=1;touch();P.wrongs.push({m,b:Math.min(n.t+.01,run.Z-.01),bar:n.bar,h:n.h,aim:n});
  ghost(svg,n.h,m,pl.x+n.at/P.len*pl.w+1.9*P.S,pl.row*P.R+btm(n.h,P.S,lines().length>1),P.S);
  tell('smsg',name&&name==nameN(n)?`${name} er rigtig, men spil den ${m>midiN(n)?'dybere':'højere'}`:`Ikke ${name||'den sorte tangent'}. Prøv igen.`,'no');
}
function sightFrame(){
  if(!run)return;
  if(run.kind=='wait')return waitFrame();
  run.lag=lag()+(delay()-lag())*.03;
  const b=beat(), spb=60/run.bpm, A=run.A, end=run.Z, ahead=b+.12/spb;
  const cuts=+$('metro').value>1?+$('metro').value:1; // run.click counts beats, and cuts is how many clicks there are in each
  while(run.click<end&&run.click<=ahead){
    const at=run.click, on=((Math.round(at*12)/12%P.per)+P.per)%P.per, whole=Math.abs(at-Math.round(at))<.01, m=$('metro').value;
    if(m!='0'&&run.kind!='listen'&&(at<A-.01||m!='bar'&&(m!='half'||P.per==4&&on%2<.01||!whole)||on<.01))tick(on<.01,(at-b)*spb,!whole);
    run.click=Math.round((Math.floor(at*cuts+.01)+1)/cuts*1e6)/1e6;
  }
  if(run.kind=='listen')while(run.note<P.seg.length&&P.seg[run.note].t<=ahead){const n=P.seg[run.note++];tone(midiN(n),(n.t-b)*spb,n.dot?Math.max(.12,n.u/2*spb*.42):Math.max(.35,n.u/2*spb*1.03),(n.h=='L'&&P.hands.length>1&&!P.turns?.62:.9)*(n.at?1:1.12)*(n.loud=='p'?.5:n.loud?1.15:1))}
  if(run.kind=='listen')sounding(heardBeat());
  if(b<A&&run.kind=='play')tell('smsg',`Indtælling: ${Math.max(1,Math.floor(b-A+P.per)+1)}`);
  else if(run.kind=='play'&&(!run.on||run.said&&now()-run.said>1.8)){run.on=1;run.said=0;tell('smsg','Spil')}
  if(b>=A-.5&&!$('won').hidden)$('won').hidden=true;
  pointer(Math.min(Math.max(heardBeat(),A),end)); // it waits at the first note during the count-in and moves with the click as it is heard
  if(run.kind=='play'&&$('ahead').checked&&b>=A){const now=Math.min(Math.floor(b/P.per),P.bars-1);if(now!=run.dim){run.dim=now;for(const g of document.querySelectorAll('#score [data-b]'))if(+g.dataset.b<=now)g.style.opacity=.06}}
  if(run.kind=='play')for(const n of P.seg)if(!n.st&&(b-n.t)*spb>rules().win+lag()){mark(n,'miss');if(!P.wrongs.some(w=>w.aim==n))say2(P.tap?'Du sprang en over':`Du ramte ikke ${nameN(n)}`)}
  if(b<A)run.quiet=now();
  if(run.kind=='play'&&now()-run.quiet>Math.max(10,2*P.per*spb)&&P.seg.some(n=>n.st=='miss')){if(!soFar('Stoppet, fordi der ikke blev spillet i et stykke tid. ')){halt();tell('smsg','Stoppet, fordi der ikke blev spillet i et stykke tid. Tryk på Start for at prøve igen.')}return}
  if(b>end+(run.kind=='play'?(rules().win+lag())/spb:0)){
    settle();const k=run;if(k.kind=='play'){for(const m in k.held){const n=k.held[m];n.len=Math.max(0,heardBeat()-n.on)}P.was={bpm:k.bpm}}halt();
    if(k.kind=='listen')tell('smsg','Nu er det dig. Tryk på Start, når du er klar.');
    else{
      const hit=P.seg.filter(n=>n.st=='hit').length;
      const q=review(), all=hit==P.seg.length&&!k.wrong, good=all&&q.off<=P.seg.length*rules().slack;
      engrave(); // now with names on the missed notes and letters on the ones that were off
      tell('smsg',`${good?'Perfekt! ':''}${hit} af ${plural(P.seg.length,'note')} var rigtige${k.wrong?`, ${plural(k.wrong,'wrong '+'key')}`:''}.`,good?'yes':'');
      $('report').innerHTML=howItWent(k,hit,q)+(hit&&+$('lv').value>2?pattern(true):'');
      const rec=savePiece(k,true);if(guide&&guide.find)findStep(rec);else{goalPiece(k,hit,good);advise(k,hit,q['◂']+q['▸']);if(!$('again').checked)toResult()}
    }
    if($('again').checked){
      const alone=k.kind=='play'&&!k.used?(k.alone||0)+now()-k.t0:0; // rounds in a row that nobody played
      if(alone>10){tell('smsg','Stoppet, fordi der ikke blev spillet i et stykke tid. Tryk på Start for at prøve igen.');return}
      begin(k.kind,true);run.alone=alone;
    }
    return;
  }
  run.raf=requestAnimationFrame(sightFrame);
}
// Loudspeakers and wireless headphones play the click a little after the screen shows it. The player follows the click, so that delay is taken off.
// The browser's figure can flicker, so it is followed slowly and the line stays steady.
const delay=()=>$('metro').value!='0'&&ac?Math.min(.35,Math.max(0,ac.outputLatency||0)):0;
const lag=()=>run.lag==null?run.lag=delay():run.lag;
const heardBeat=()=>beat()-lag()*run.bpm/60;
// Notes still open that are close enough to now
const within=()=>{const b=heardBeat(), spb=60/run.bpm;return P.seg.filter(x=>!x.st&&Math.abs(x.t-b)*spb<=rules().win)};
function releaseSight(m){
  const n=run&&run.held[m];if(!n)return;
  delete run.held[m];n.len=heardBeat()-n.on;
  if(run.kind=='play'&&$('tell').checked){if(tooShort(n)){badge(n,'S');say2('Sluppet for tidligt')}else if(late3(n)){badge(n,'L');say2('Holdt for længe')}}
}
// Looks at each note that was hit: in time, held long enough, pressed firmly.
/* What was pressed by mistake is kept with the place in the music: {m key, b beat, h hand, aim the note it was meant for}. */
const LONGER={loose:.6,medium:.4,strict:.25};
const late3=n=>{const spb=60/(run||P.was).bpm;return n.len!=null&&!n.dot&&!P.tap&&(n.len-n.u/2)*spb>LONGER[$('strict').value]&&P.seg.some(x=>x.h==n.h&&x.t>n.t&&x.t<n.t+n.len)}; // still down well after the next note of the hand
const tooShort=n=>n.len!=null&&!n.dot&&n.len<n.u/2*(n.smooth?Math.min(.9,rules().hold+.2):rules().hold);
// A key pressed just before a new row belongs with the note it was meant for, on that row.
const strayBar=w=>w.aim&&P.place[w.aim.bar].row!=P.place[w.bar].row?w.aim.bar:w.bar;
function strayAt(w){const S=P.S, pl=P.place[strayBar(w)], near=w.aim&&P.place[w.aim.bar].x+w.aim.at/P.len*P.place[w.aim.bar].w;const by=o=>pl.x+(o.b/P.per-strayBar(w))*pl.w, close=o=>near!=null&&(strayBar(o)!=o.bar||Math.abs(by(o)-near)<1.7*S), wide=SEMI.includes(w.m%12)?1.8:3.1;return close(w)?near+(wide+2.6*Math.min(2,Math.max(0,P.wrongs.filter(o=>o.aim==w.aim&&close(o)).indexOf(w))))*S:by(w)}
// The key that was pressed by mistake, in red on the staff where the line was
function stray(w){
  const sharp=!N[SEMI.indexOf(w.m%12)], base=sharp?w.m-1:w.m, d=7*(Math.floor(base/12)-1)+SEMI.indexOf(base%12), st=d-staffOf(w.h).bottom, S=P.S;if(st<-6||st>14)return '';
  const b=P.place[strayBar(w)].row*P.R+btm(w.h,S,lines().length>1), x=strayAt(w), y=b-st*S/2;let led='';
  for(let l=-2;l>=st;l-=2)led+=rule(x-.35*S,b-l*S/2,x+1.5*S,b-l*S/2,1.5);for(let l=10;l<=st;l+=2)led+=rule(x-.35*S,b-l*S/2,x+1.5*S,b-l*S/2,1.5);
  return `<g class="stray" data-b="${strayBar(w)}" data-aim="${w.aim?P.notes.indexOf(w.aim):-1}">${led}${sharp?glyph(G.sharp,x-1.1*S,y,S):''}${glyph(G.black,x,y,S)}<text x="${x+.6*S}" y="${st<4?y+2.1*S:y-1.1*S}">${nameD(d)}${sharp?'♯':''}</text></g>`;
}
function addStray(w){const svg=document.querySelector('#score svg');if(!svg||!stray(w))return;const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.innerHTML=stray(w);svg.insertBefore(g.firstChild,$('cursor'))}
function badge(n,x){ // the same sign as after the piece, put on the note while you play
  const g=document.querySelector(`#score [data-i="${P.notes.indexOf(n)}"]`);if(!g)return;g.classList.add('off');
  if(g.querySelector('text'))return;
  const keep=[n.tag,n.st];n.tag=x;const i=document.createElementNS('http://www.w3.org/2000/svg','g');i.innerHTML=noteSvg(n,P.place[n.bar].x+n.at/P.len*P.place[n.bar].w,P.place[n.bar].row*P.R+btm(n.h,P.S,lines().length>1),P.S);
  const t=i.querySelector('text');if(t)g.append(t);[n.tag,n.st]=keep;
}
function say2(text,c='no'){if(!run||!$('tell').checked)return;run.said=now();tell('smsg',text,c)}
function review(){
  const k=rules(), hit=P.seg.filter(n=>n.st=='hit'), t={'◂':0,'▸':0,S:0,Q:0,K:0,L:0};
  for(const n of hit){
    const short=n.len!=null&&!n.dot&&n.len<n.u/2*(n.smooth?Math.min(.9,k.hold+.2):k.hold), long=n.dot&&n.len!=null&&n.len>n.u/2*.75, soft=n.vel!=null&&n.loud!='p'&&n.vel<k.soft;
    if(n.tag)t[n.tag]++;if(short)t.S++;if(soft)t.Q++;
    const over=late3(n);if(over)t.L++;if(long)t.K++;n.tag=n.tag||(short?'S':soft?'Q':long?'K':over?'L':null);
  }
  return {...t,hit:hit.length,off:hit.filter(n=>n.tag&&n.tag!='K'&&n.tag!='L').length};
}
// Compares how hard the keys were pressed in the loud and the soft parts. Needs a digital piano.
function louder(){
  const mean=v=>{const a=P.seg.filter(n=>n.st=='hit'&&n.loud==v&&n.vel!=null).map(n=>n.vel);return a.length>3?a.reduce((x,y)=>x+y,0)/a.length:null}, f=mean('f'), p=mean('p');
  return f==null||p==null?'':`<span><b>Kraftigt og svagt</b> ${f-p>=12?'tydelig forskel':f-p>=4?'lidt forskel, gør den større':f-p<=-4?'omvendt, p var kraftigst':'ingen forskel at høre endnu'}</span>`;
}
function pressSight(m,v){
  if(run&&run.kind=='wait')return pressWait(m);
  if(!run||run.kind!='play')return;
  const b=heardBeat(), spb=60/run.bpm;
  if((b-run.A)*spb<-rules().win)return;
  settle();run.used=1;run.quiet=now();
  const meant=P.seg.filter(x=>!x.timed&&(P.tap||midiN(x)==m)&&Math.abs(x.t-b)*spb<=REACH).sort((x,y)=>Math.abs(x.t-b)-Math.abs(y.t-b))[0];
  if(meant){meant.timed=1;logBeat((b-meant.t)*spb)}
  const fit=P.tap?within().sort((x,y)=>Math.abs(x.t-b)-Math.abs(y.t-b))[0]:within().find(x=>midiN(x)==m); // the earliest one still open, or for rhythm the nearest
  if(!secret())flash(m,!!fit);
  if(!fit){ // it counts against the note it was meant for: the next one due within a second
    run.wrong++;run.sure=0;touch();const aim=P.seg.find(x=>!x.st&&(x.t-b)*spb<=1);if(aim)aim.slip=1;
    const open=P.seg.filter(x=>!x.st||x.st=='miss').filter(x=>Math.abs(x.t-b)*spb<=1).sort((x,y)=>Math.abs(x.t-b)-Math.abs(y.t-b)||Math.abs(midiN(x)-m)-Math.abs(midiN(y)-m))[0], at=Math.min(Math.max(b,run.A),run.Z-.01);
    if(P.tap){say2('Ét tryk for meget');return}
    const near=open||P.seg.slice().sort((x,y)=>Math.abs(x.t-b)-Math.abs(y.t-b))[0], w={m,b:at,bar:Math.floor(at/P.per),h:open?open.h:P.hands.length>1?m<60?'L':'R':near.h,aim:open};P.wrongs.push(w);
    const key=keyName(m);if($('tell').checked)addStray(w);say2(open&&midiN(open)%12==m%12?`${key} er rigtig, men spil den ${m>midiN(open)?'dybere':'højere'}`:open?`Du spillede ${key}, ikke ${nameN(open)}`:`Du spillede ${key}, men den står der ikke`);return}
  const off=(b-fit.t)*spb, k=rules();if(off>k.neat){run.late++;fit.tag='▸'}else if(off<-k.neat){run.early++;fit.tag='◂'}
  fit.on=b;run.held[m]=fit;if(v!=null){fit.vel=v;run.force=true}
  mark(fit,'hit');
  if(fit.tag&&$('tell').checked){badge(fit,fit.tag);say2(fit.tag=='▸'?'Lidt for sent':'Lidt for tidligt')}
}
const keyName=m=>{const sharp=!N[SEMI.indexOf(m%12)];return N[SEMI.indexOf((sharp?m-1:m)%12)]+(sharp?'♯':'')};
/* After a piece: press a note, or hold the mouse over it, to see what was written beside what was played. */
let seenAt=null, steer=0;
function noteShut(){if(seenAt)seenAt.classList.remove('picked');seenAt=null;$('played').hidden=true}
function noteShow(g){
  const n=P.notes[g.dataset.i??g.dataset.aim];if(!n||run||!P.was||!n.st)return noteShut();
  if(seenAt==g&&!$('played').hidden)return;noteShut();seenAt=g;g.classList.add('picked');
  const spb=60/P.was.bpm, u=n.u/2, off=n.on==null?0:n.on-n.t, len=n.len, k=rules(), bad=P.wrongs.filter(w=>w.aim==n), x=v=>46+(v+.5)*200/(Math.max(u,off+(len||0))+1), sec=Math.abs(off*spb).toFixed(2).replace('.',',');
  const bar=(y,a,b,c)=>`<rect x="${x(a)}" y="${y}" width="${Math.max(4,x(b)-x(a))}" height="16" rx="3" fill="${c}"/>`;
  const when=P.was.wait?n.slip?'':'Rigtig i første forsøg':n.st=='miss'?'Ikke spillet':P.tap&&n.on==null?'':Math.abs(off*spb)<=k.neat?'I takt':off<0?`${sec} sekunder for tidligt`:`${sec} sekunder for sent`;
  const held=P.was.wait||n.st=='miss'||len==null?'':n.dot?(len>u*.75?'Holdt for længe: en prik betyder kort':'Kort, som prikken viser'):tooShort(n)?'Sluppet for tidligt':late3(n)?'Holdt for længe':'Holdt længe nok';
  const sides2=['Musik','Dig'], box=$('played');box.innerHTML=`<b>${P.tap?'Rytme':nameN(n)}</b><p>${[[...new Set(bad.map(w=>w.m))].filter(m=>(m-midiN(n))%12).length?`Du trykkede på ${[...new Set(bad.filter(w=>(w.m-midiN(n))%12).map(w=>keyName(w.m)))].join(', ')}`:'',[...new Set(bad.map(w=>w.m))].filter(m=>!((m-midiN(n))%12)).map(m=>{const key=keyName(m);return `${key} er rigtig, men spil den ${m>midiN(n)?'dybere':'højere'}`}).join('<br>'),n.st=='miss'&&bad.some(w=>(w.m-midiN(n))%12==0)?'':when,held].filter(Boolean).join('<br>')}</p>`+(n.st=='hit'&&n.on!=null?`<svg viewBox="0 0 250 62" aria-hidden="true"><text x="0" y="19">${sides2[0]}</text>${bar(7,0,u,'var(--ink)')}<text x="0" y="49">${sides2[1]}</text>${bar(37,off,off+(len==null?u:Math.max(.05,len)),Math.abs(off*spb)<=k.neat&&held!='Holdt for længe'&&!tooShort(n)?'var(--ok)':'var(--red)')}<path d="M${x(0)} 0V62M${x(u)} 0V62" stroke="var(--ink)" stroke-width="1" stroke-dasharray="3 3" opacity=".5"/></svg>`:'');
  box.hidden=false;const p=g.getBoundingClientRect(), W=box.offsetWidth, H=box.offsetHeight, below=p.bottom+10;
  box.style.left=Math.max(8,Math.min(p.left+p.width/2-W/2,innerWidth-W-8))+'px';box.style.top=(below+H<=innerHeight-8?below:Math.max(8,p.top-H-10))+'px';
}
{const of=e=>e.target.closest('[data-i],[data-aim]');
  $('score').addEventListener('pointerover',e=>{if(e.pointerType=='mouse'){const g=of(e);if(g)noteShow(g);else noteShut()}});
  $('score').addEventListener('pointerleave',e=>{if(e.pointerType=='mouse')noteShut()});
  $('score').addEventListener('click',e=>{const g=of(e);if(g)noteShow(g);else noteShut()});
  $('score').addEventListener('keydown',e=>{const all=[...$('score').querySelectorAll('[data-i]')], i=all.indexOf(seenAt), k={ArrowRight:1,ArrowLeft:-1}[e.key];if(e.key=='Escape')noteShut();if(!k||run||!P.was)return;e.preventDefault();const g=all[Math.max(0,Math.min(all.length-1,i+k))];steer=performance.now();g.scrollIntoView({block:'nearest'});noteShow(g)});
  addEventListener('pointerdown',e=>{if(seenAt&&!e.target.closest('#score'))noteShut()});addEventListener('resize',noteShut);document.querySelector('main').addEventListener('scroll',()=>{if(performance.now()-steer>400)noteShut()},{passive:true});
}

/* ---------- Note stream ---------- */
let F=null;
const picks=()=>[...new Set($('picks').value.split(','))].filter(k=>/^[RL]\d\d$/.test(k)&&(k[0]=='R'?k.slice(1)>=28&&k.slice(1)<=TOP:k.slice(1)>=DEEP&&k.slice(1)<=28)).map(k=>({h:k[0],d:+k.slice(1)}));
// The chosen notes, when they are in use
const picking=()=>{const ns=$('range').value=='pick'?picks():[];return ns.length>1?ns:null};
const fhands=()=>F?F.hands:picking()?['R','L'].filter(h=>picking().some(n=>n.h==h)):$('fclef').value=='B'?['R','L']:[$('fclef').value];
// The lowest and highest note in Note stream. They are kept for the whole grand staff and cut to the clef in use.
const PRESET={near:[21,35],all:[17,39]}, DEEP=14, TOP=42, APART=2;
const kept=()=>{const [a,b]=$('reach').value.split(',').map(Number);return a>=DEEP&&b<=TOP&&b-a>=APART?[a,b]:PRESET.near};
function reach(hs=[...$('fclef').value=='B'?'RL':$('fclef').value]){
  const min=hs.includes('L')?DEEP:28, max=hs.includes('R')?TOP:28, own=picking();if(own)return [Math.min(...own.map(n=>n.d)),Math.max(...own.map(n=>n.d)),min,max];let [a,b]=kept();
  a=Math.min(Math.max(a,min),max-APART);b=Math.max(Math.min(b,max),a+APART);return [a,b,min,max];
}
const inReach=()=>{const own=picking();if(own)return own;const [a,b]=reach();return fhands().filter(h=>h=='R'?b>=28:a<=28).flatMap(h=>span(Math.max(a,h=='R'?28:DEEP),Math.min(b,h=='R'?TOP:28)).map(d=>({h,d})))};
function setReach(which,d){
  let [a,b,min,max]=reach();const was=kept();
  if(which=='hi')b=Math.max(a+APART,Math.min(max,d));else a=Math.min(b-APART,Math.max(min,d));
  // a clef that is not in use keeps its own end
  if(a==min&&was[0]<min)a=was[0];if(b==max&&was[1]>max)b=was[1];
  $('reach').value=a+','+b;$('range').value=Object.keys(PRESET).find(k=>PRESET[k].join()==a+','+b)||'own';
}
function handles(){
  if(!$('own').open)return;
  const hs=fhands(), both=hs.length>1, S=9, W=250, x1=both?2*S:1, [a,b]=reach();
  const home=(d,w)=>!both?hs[0]:d>28||d==28&&w=='hi'?'R':'L', y=(d,w)=>{const h=home(d,w);return btm(h,S,both)-(d-staffOf(h).bottom)*S/2};
  handles.y=y;
  const nx=W*.55, mid=(y(a,'lo')+y(b,'hi'))/2, one=(d,w)=>{const Y=y(d,w), h=home(d,w), name=noteName(h+d), hi=w=='hi', k=hi?-1:1, end=Y+k*46, cx=nx+.8*S, tip=`${name}: træk den op eller ned`;
    return `<g class="limit" data-w="${w}" role="slider" tabindex="0" aria-orientation="vertical" aria-label="${hi?'Højeste':'Laveste'} node" aria-valuemin="${DEEP}" aria-valuemax="${TOP}" aria-valuenow="${d}" aria-valuetext="${name}"><title>${tip}</title><rect x="${cx-26}" y="${Math.min(mid,end)}" width="52" height="${Math.abs(mid-end)}" rx="8" fill="transparent"/>${noteSvg({h,d,u:8,st:''},nx,btm(h,S,both),S)}<text x="${cx}" y="${Y+k*(S+8)+(hi?0:10)}">${name}</text><path class="grip" d="M${cx-5} ${Y+k*(S+27)}l5 ${k*5}l5 ${-k*5}"/></g>`};
  $('ownstaff').innerHTML=`<svg width="${W}" height="${rowH(S,both)+4*S}" viewBox="0 ${-2*S} ${W} ${rowH(S,both)+4*S}">${staves(hs,S,x1,W-1,0)}${one(b,'hi')}${one(a,'lo')}</svg>`;
}
// Opens when My own range is chosen
function ownRange(){if(F)return;railShow(false);if(!$('own').open)$('own').showModal();handles()}
$('ownopen').addEventListener('click',()=>$('range').value=='pick'?pickNotes():ownRange());$('owndone').addEventListener('click',()=>$('own').close());$('own').addEventListener('pointerdown',e=>{if(e.target==$('own'))$('own').close()});$('own').addEventListener('keydown',e=>e.stopPropagation());$('own').addEventListener('close',()=>save());
/* The notes one by one: every note of both staves stands in a row, and the chosen ones are blue. */
let pickFrom='near';
$('fkind').addEventListener('change',()=>{if(!guide&&!F&&mode=='stream'&&$('range').value=='pick'&&picks().filter(n=>!tooHigh(n.h,n.d)).length<2)pickNotes()});
// A chord stands on the chosen note, so it needs room above it on the staff
const tooHigh=(h,d)=>$('fkind').value!='one'&&d+4>(h=='R'?TOP:30);
function pickDraw(focus){
  const S=9, g=23, x1=2*S, x0=x1+5*S, W=x0+15*g+4, H=rowH(S,true)+5*S, on=new Set(picks().filter(n=>!tooHigh(n.h,n.d)).map(n=>n.h+n.d)), at=$('pickstaff').scrollLeft;let s=staves(['R','L'],S,x1,W-1,0)+rule(W-1,btm('R',S,true)-4*S,W-1,btm('L',S,true),2);
  for(const h of ['R','L'])span(h=='R'?28:DEEP,h=='R'?TOP:28).forEach((d,i)=>{
    const b=btm(h,S,true), st=d-staffOf(h).bottom, x=x0+i*g, y=b-st*S/2, k=h+d;let q='';
    for(let l=-2;l>=st;l-=2)q+=rule(x-.3*S,b-l*S/2,x+1.48*S,b-l*S/2,1.3);for(let l=10;l<=st;l+=2)q+=rule(x-.3*S,b-l*S/2,x+1.48*S,b-l*S/2,1.3);
    const low=Math.max(b,y)+(innerWidth<=600?3:2.6)*S, tall=Math.min(b-4*S,y)-S;
    s+=`<g class="pk" data-k="${k}" role="checkbox" tabindex="0"${tooHigh(h,d)?' aria-disabled="true"':''} aria-checked="${on.has(k)}" aria-label="${noteName(k)}, ${h=='R'?'treble':'bass'}"><rect x="${x+.6*S-g/2}" y="${tall}" width="${g}" height="${low-tall+6}" rx="5"/>${q}${glyph(G.black,x,y,S)}<text x="${x+.6*S}" y="${low}">${nameD(d)}</text></g>`});
  const box=$('pickstaff');box.innerHTML=`<svg viewBox="0 ${-3*S} ${W} ${H}">${s}</svg>`;
  const q=box.firstChild.getBBox();box.firstChild.setAttribute('viewBox',`0 ${q.y-3} ${W} ${q.height+6}`);
  const n=on.size;box.scrollLeft=at;$('pickhigh').hidden=$('fkind').value=='one';$('pickn').textContent=n>1?`${n} noder valgt.`:n?'Vælg mindst én mere.':'Vælg mindst to noder.';$('pickdone').disabled=n<2;$('picknone').disabled=!n;
  if(focus)box.querySelector(`[data-k=${focus}]`).focus({preventScroll:true});
}
function pickTurn(k,focus){if(tooHigh(k[0],+k.slice(1)))return;const ks=picks().map(n=>n.h+n.d), i=ks.indexOf(k);if(i<0)ks.push(k);else ks.splice(i,1);$('picks').value=ks.join();pickDraw(focus&&k)}
function pickNotes(was){if(F)return;pickFrom=was||pickFrom;railShow(false);$('pickweak').disabled=weakest().length<2;if(!$('picker').open)$('picker').showModal();pickDraw()}
$('pickstaff').addEventListener('click',e=>{const g=e.target.closest('.pk');if(g)pickTurn(g.dataset.k,true)});
$('picker').addEventListener('keydown',e=>{e.stopPropagation();const g=e.target.closest('.pk');if(!g)return;
  if(e.key==' '||e.key=='Enter'){e.preventDefault();pickTurn(g.dataset.k,true)}
  const by={ArrowRight:'nextElementSibling',ArrowLeft:'previousElementSibling'}[e.key], to=by&&g[by];if(to&&to.matches('.pk')){e.preventDefault();to.focus()}});
$('pickweak').addEventListener('click',()=>{$('picks').value=weakest().map(k=>k.slice(0,3)).join();pickDraw()});
$('picknone').addEventListener('click',()=>{$('picks').value='';pickDraw()});
$('pickdone').addEventListener('click',()=>$('picker').close());$('picker').addEventListener('pointerdown',e=>{if(e.target==$('picker'))$('picker').close()});
// Fewer than two notes is no choice, so the range from before comes back
$('picker').addEventListener('close',()=>{if(picks().filter(n=>!tooHigh(n.h,n.d)).length<2)$('range').value=pickFrom;labels();save();fit();flowStop()});
const pickKey=m=>{const i=SEMI.indexOf(m%12), d=7*(Math.floor(m/12)-1)+i;if(i>=0&&d>=DEEP&&d<=TOP)pickTurn((d>=28?'R':'L')+d)};
function limitTo(w,d){setReach(w,d);handles();rows();fit()}
{let drag=null,grab=0;const box=$('ownstaff');
  box.addEventListener('pointerdown',e=>{const g=e.target.closest('.limit');if(!g||F)return;e.preventDefault();{const [a,b]=reach(), y=e.clientY-box.querySelector('svg').getBoundingClientRect().top-18, hi=y-handles.y(b,'hi'), lo=y-handles.y(a,'lo');drag=Math.abs(hi)<=Math.abs(lo)?'hi':'lo';grab=drag=='hi'?hi:lo}box.setPointerCapture(e.pointerId);box.classList.add('dragging');box.querySelector(`[data-w=${drag}]`).focus({preventScroll:true})});
  box.addEventListener('pointermove',e=>{if(!drag||F)return;const top=box.querySelector('svg').getBoundingClientRect().top, y=e.clientY-top-18-grab, [a,b,min,max]=reach(), all=span(drag=='hi'?a+APART:min,drag=='hi'?max:b-APART);
    const d=all.reduce((p,q)=>Math.abs(handles.y(q,drag)-y)<Math.abs(handles.y(p,drag)-y)?q:p);if(d!=(drag=='hi'?b:a))limitTo(drag,d)});
  const drop=()=>{if(drag){drag=null;box.classList.remove('dragging');save()}};for(const e of ['pointerup','pointercancel'])box.addEventListener(e,drop);
  box.addEventListener('keydown',e=>{const g=e.target.closest('.limit'), by={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1,PageUp:7,PageDown:-7}[e.key];if(!g||!by)return;e.preventDefault();const w=g.dataset.w,[a,b]=reach();limitTo(w,(w=='hi'?b:a)+by);save();box.querySelector(`[data-w=${w}]`).focus({preventScroll:true})})}
/* Chords in Note stream: d is the lowest note and up the steps above it. White keys only, so every chord belongs to C major. */
const KINDS={chord:[[0,2,4]],inv:[[0,2,4],[0,2,5],[0,3,5]]};
function inStream(){
  const ns=inReach(), ups=KINDS[$('fkind').value];if(!ups)return ns;
  const out=ns.flatMap(n=>ups.filter(u=>picking()?n.d+u[2]<=(n.h=='R'?TOP:30):ns.some(x=>x.h==n.h&&x.d==n.d+u[2])).map(up=>({...n,up})));
  return out.length?out:ns.slice(picking()?-1:0).slice(0,1).map(n=>({...n,up:ups[0]})); // a range too small for a chord
}
const chordName=f=>{const r=nameD(f.d+(f.up[2]==4?0:f.up[1]==2?5:3));return r+('DEA'.includes(r)?'m':r=='B'?'dim':'')};
function pressChord(f,m){
  const ds=f.up.map(u=>f.d+u), w=ds.find(d=>midiD(d)==m), late=F.hold==f;flash(m,w!=null);F.used=1;F.held=0;touch();
  if(late&&!f.told){f.told=1;F.missed.push({h:f.h,d:f.d,up:f.up});for(const d of ds)if(!f.got.has(d))log(f.h,d,0,false)}
  if(w==null){
    if(!late)F.wrong++;else f.tries=(f.tries||0)+1;f.bad=1;
    const near=ds.find(d=>!f.got.has(d)&&midiD(d)%12==m%12);
    return tell('fmsg',f.tries>1?`Det er ${chordName(f)}: ${ds.map(nameD).join(', ')}.`:near!=null?`${nameD(near)} er rigtig, men spil den ${m>midiD(near)?'dybere':'højere'}`:`${keyName(m)} er ikke med i akkorden. Prøv igen.`,'no');
  }
  if(f.got.has(w))return;
  f.got.add(w);if(!late)log(f.h,w,0,!f.bad,null);
  if(f.got.size<ds.length){paint(f);return tell('fmsg',f.got.size==1?'To noder mere.':'Én node mere.')}
  if(!late){F.hit++;if(!f.bad)F.clean++}
  f.st='hit';f.left=.6;F.since=now();F.hold=null;paint(f);tell('fmsg',`${chordName(f)}. ${late?'Fundet. Vi fortsætter.':`${F.hit} fanget`}`,'yes');
}
function chordSvg(n,b,S){
  const at=d=>b-(d-staffOf(n.h).bottom)*S/2, up=n.d+n.up[1]-staffOf(n.h).bottom<=4, beam={up,y:up?at(n.d+n.up[2])-3.5*S:at(n.d)+3.5*S,chord:1}, named=$('fnames').value=='on';
  // the name stands over the stem, or over the top note when the stem goes down, and never on the lines
  const name=named?`<text class="chord" x="${.6*S}" y="${Math.min(b-4*S,up?beam.y+.2*S:at(n.d+n.up[2])-.5*S)-.7*S}" style="font-size:${Math.max(16,1.7*S)}px">${chordName(n)}</text>`:n.late?`<text x="${2.3*S}" y="${at(n.d+n.up[1])+5}">${chordName(n)}</text>`:'';
  return n.up.map(u=>`<g class="${n.got.has(n.d+u)?'hit':''}">${noteSvg({h:n.h,d:n.d+u,u:2,st:''},0,b,S,beam)}</g>`).join('')+name;
}
function flowStage(){
  const W=$('flow').clientWidth;if(!W)return;
  const hands=fhands(), both=hands.length>1, S=(W<560||innerHeight<380?9:11)*sized(), x1=both?2*S:1, line=x1+6*S;
  const bot=btm(hands[hands.length-1],S,both);
  $('flow').innerHTML=`<svg height="${rowH(S,both)}" role="img" aria-label="Noder, der bevæger sig ind fra højre">${staves(hands,S,x1,W-1,0)}<path class="cur" d="M${line} ${2*S}V${bot+2*S}"/><g id="moving"></g></svg>`;
  Object.assign(flowStage,{W,S,both,line,gap:Math.max(90,Math.min(170,W/4),7*S)});
  if(F)F.items.forEach(paint);
}
function paint(n){
  if(!n.el){n.el=document.createElementNS('http://www.w3.org/2000/svg','g')}
  {const b=btm(n.h,flowStage.S,flowStage.both);n.el.innerHTML=n.up?chordSvg(n,b,flowStage.S):noteSvg(n,0,b,flowStage.S)}n.el.setAttribute('class',n.st||(n.late?'miss':''));
  if(n.el.parentNode!=$('moving'))$('moving').append(n.el);
  n.el.setAttribute('transform',`translate(${n.x} 0)`);
}
function flowStop(msg='Tryk på Start, og spil hver node, når den kommer.',c=''){const k=F;$('fnext').hidden=true;if(F)cancelAnimationFrame(F.raf);F=null;document.body.classList.remove('flowing');$('fgo').textContent='Start';tell('fmsg',msg,c);flowStage();if(k){flowRest(k);saveRound(k)}}
/* After Stop the notes glide to rest and fade. When something has moved one way for a while and stops dead,
   the eye sees still things drift the other way; an even, slow end makes that weaker. */
function flowRest(k){
  const v=k.hold||matchMedia('(prefers-reduced-motion:reduce)').matches?0:flowStage.gap*$('spd').value/60, T=1.6, box=$('moving'), t0=now();
  const left=k.items.filter(n=>n.el).map(n=>({el:n.el,x:n.x,o:n.st?Math.max(0,Math.min(1,n.left*3)):1}));if(!left.length)return;
  box.setAttribute('aria-hidden','true');for(const n of left)box.append(n.el);
  (function step(){
    if(!box.isConnected||F)return; // the staff was drawn again
    const p=Math.min(1,(now()-t0)/T);if(p==1)return box.replaceChildren();
    for(const n of left){n.el.setAttribute('transform',`translate(${n.x-v*T*(1-(1-p)**3)/3} 0)`);n.el.setAttribute('opacity',n.o*(1-p))}
    requestAnimationFrame(step);
  })();
}
function flowStart(){
  railShow(false);audio();$('won').hidden=$('fnext').hidden=true;F={range:$('range').value,leap:+$('leap').value,kind:$('fkind').value,begun:now(),clean:0,size:+$('flen').value||Infinity,hands:fhands(),chords:!!KINDS[$('fkind').value],notes:inStream(),used:0,hold:null,held:0,items:[],made:0,hit:0,wrong:0,missed:[],last:now(),since:now()};flowStage();
  spawn();F.items[0].first=1; // from the far right, so there is time to get ready

  seen=now();seenMode=mode;$('fgo').textContent='Stop';document.body.classList.add('flowing');tell('fmsg',F.size<Infinity?F.chords?`${F.size} akkorder skal fanges`:`${F.size} noder skal fanges`:'Tryk på Stop, når du er færdig');resize(zoom);F.raf=requestAnimationFrame(flowFrame);
}
function spawn(x=flowStage.W){
  const far=picking()?0:+$('leap').value, near=far&&F.prev?F.notes.filter(n=>Math.abs(n.d-F.prev.slice(1))<=far):F.notes;
  const {h,d,up}=pickNote(near.length?near:F.notes,F.notes.length>2?F.prev:null); // with only two notes the same one may come again, or you would know the next one
  F.prev=h+d;F.made++;
  const n={h,d,u:2,st:'',x,born:now(),...(up?{up,got:new Set()}:{})};F.items.push(n);paint(n);
}
function flowFrame(){
  if(!F)return;
  const t=now(), dt=Math.min(.1,t-F.last), {W,gap,line,S}=flowStage;F.last=t;F.slow=Math.min(F.slow||99,+$('spd').value); // a hidden tab simply pauses
  if(F.hold&&(F.held+=dt)>300&&F.hit+F.missed.length)return flowResult('Stoppet, fordi der ikke blev spillet i et stykke tid. ');
  if(F.held>300)return flowStop('Stoppet, fordi der ikke blev spillet i et stykke tid. Tryk på Start for at prøve igen.');
  if(innerWidth<=640){const a=F.items.find(x=>!x.st);if(a&&a!=F.eye){F.eye=a;const k=key(midiD(a.d)), kb=$('kb');if(k){const x=k.getBoundingClientRect(), y=kb.getBoundingClientRect();if(x.left<y.left+30||x.right>y.right-30)kb.scrollBy({left:x.left+x.width/2-y.left-y.width/2,behavior:'smooth'})}}}
  const last=F.items[F.items.length-1];
  if(F.made<F.size&&(!last||last.x<=W-gap))spawn();
  for(const n of F.items){
    if(!F.hold)n.x-=gap*$('spd').value/60*dt;
    if(!n.st&&!F.hold&&n.x<=line){n.x=line;n.late=1;F.hold=n;F.held=0;paint(n);tell('fmsg',n.up?'For sent. Find akkorden for at komme videre.':'For sent. Find tangenten for at komme videre.','no')} // counted at the next key press, so walking away costs nothing
    if(n.st)n.left-=dt;
    if(!F.hold||n.drawn!=n.x)n.el.setAttribute('transform',`translate(${n.drawn=n.x} 0)`);
    if(n.st)n.el.setAttribute('opacity',Math.max(0,Math.min(1,n.left*3)));
  }
  F.items=F.items.filter(n=>{const keep=!n.st||n.left>0;if(!keep)n.el.remove();return keep});
  if(F.made==F.size&&!F.items.length)return flowResult();
  F.raf=requestAnimationFrame(flowFrame);
}
// How it went. A round tells it at the end, Endless when it is stopped.
function flowResult(first=''){
  const k=F, all=k.hit+k.missed.length, good=k.hit==all&&!k.wrong, often={};for(const n of k.missed){const s=n.up?chordName(n):`${noteName(n.h+n.d)} (${n.h=='R'?'G':'F'}‑nøglen)`;often[s]=(often[s]||0)+1}
  const miss=Object.keys(often).sort((a,b)=>often[b]-often[a]);
  flowStop(first+`${good?'Perfekt! ':''}${k.hit} af ${all} fanget${k.wrong?`, ${plural(k.wrong,'wrong '+'key')}`:''}.${miss.length?` Øv ${miss.slice(0,4).join(', ')}.`:''}`,good?'yes':'');
  if(!k.chords)goalRound(k,all);if(!first&&all>=15)flowAdvice(k.clean/all);
}
/* What to do after a round: one thing at a time. First a little faster, then the whole staff or bigger jumps, then faster again. */
let flowNext=null;
function flowAdvice(part){
  const spd=+$('spd').value, near=$('range').value=='near', leap=+$('leap').value, box=$('fnext');
  const say=(text,label,f)=>{box.firstElementChild.textContent=text;box.lastElementChild.textContent=label;flowNext=f;box.hidden=false};
  const set=(id,v)=>()=>{$(id).value=v;$(id).dispatchEvent(new Event(id=='spd'?'input':'change'));save();flowStop()}, again=()=>$('fgo').click();
  const path=store.read(PATH)||{}, pace=(text,v)=>say(text,`Sæt til ${v} noder/min`,set('spd',v));
  if(part>=.9){
    if(near&&path.near){store.write(PATH,{...path,near:path.near-1})} // sent back from the whole staff: three good rounds first
    const [a,b]=reach(), stay=near&&path.near||0, out=!stay&&weakest().some(k=>k.slice(1)<a||k.slice(1)>b);
    if(near&&(spd>=30||out))return say(out?'Godt fanget! Nogle af dine svage noder ligger længere ude, så prøv hele nodesystemet.':'Godt fanget! Prøv nu hele nodesystemet.','Hele nodesystemet',set('range','all'));
    if(leap&&spd>=30){const o=[...$('leap').options], n=o[o.findIndex(x=>x.value==leap)+1];return say('Godt fanget! Prøv nu større spring.',n.textContent,set('leap',n.value))}
    return spd<80?pace('Godt fanget! Nu lidt hurtigere.',Math.min(80,spd+4)):say('Godt fanget, og i den højeste fart!','Spil igen',again);
  }
  if(part>=.7)return say('Næsten! En runde mere i samme fart vil hjælpe.','Spil igen',again);
  if(spd>14)return pace('Mange noder var svære at finde. Tag det langsommere.',Math.max(10,spd-4));
  if($('range').value=='all')return say('Mange noder var svære at finde. Hold dig tættere på midter-C indtil videre.','Omkring midter-C',()=>{store.write(PATH,{...path,near:3});set('range','near')()});
  if(!leap||leap>3)return say('Mange noder var svære at finde. Mindre spring gør det lettere.','3 trin',set('leap','3'));
  say('Mange noder var svære at finde. Tag dig god tid, og prøv igen.','Spil igen',again);
}
$('fnext').lastElementChild.addEventListener('click',()=>{const f=flowNext;$('fnext').hidden=true;if(f)f()});
function pressFlow(m){
  const f=F&&F.items.find(x=>!x.st);if(!f)return;
  if(f.up)return pressChord(f,m);
  const want=midiD(f.d), n=N[SEMI.indexOf(m%12)], ok=m==want;
  flash(m,ok);
  const late=F.hold==f;F.used=1;F.held=0;touch();
  if(late&&!f.told){f.told=1;F.missed.push({h:f.h,d:f.d});log(f.h,f.d,0,false)} // one miss; the late presses count for nothing
  if(ok){
    if(!late){log(f.h,f.d,0,!f.bad,f.first?null:now()-Math.max(f.born,F.since));F.hit++;if(!f.bad){F.clean++;F.row=(F.row||0)+1;F.top=Math.max(F.top||0,F.row);if(F.hands.length>1&&PRESET[F.range])for(const w of F.range=='all'?F.slow>=30?['near','all']:['near']:['near'])if(F.top>(goals.best['row'+w]||0)){goalsIn();raise('row'+w,F.top);store.write(GOALS,goals)}}else F.row=0}else F.row=0
    f.st='hit';f.left=.5;F.since=now();F.hold=null;paint(f);tell('fmsg',late?'Fundet. Vi fortsætter.':`${F.hit} fanget`,'yes');
  }else{
    if(!late)F.wrong++;else f.tries=(f.tries||0)+1;f.bad=1;
    tell('fmsg',f.tries>1?`Det er ${noteName(f.h+f.d)}.`:n==nameD(f.d)?`${n} er rigtig, men spil den ${m>want?'dybere':'højere'}`:`Ikke ${n||'en sort tangent'}. Prøv igen.`,'no');
  }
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
  if(Array.isArray(r.beat))o.beat=[0,1,2].map(i=>num(r.beat[i])); // early, in time, late
  for(const m of ['single','sight','stream'])if(num(r.ms&&r.ms[m]))o.ms[m]=r.ms[m];
  const tidy=(from,to)=>{for(const k in from||{})if(/^[RL]\d\d[sf]?$/.test(k)&&Array.isArray(from[k]))to[k]=[0,1,2,3].map(i=>num(from[k][i]));return to};
  tidy(r.notes,o.notes);
  if(r.lv)for(const k in r.lv)if(/^([1-6]|T)$/.test(k)&&r.lv[k]){const x=r.lv[k];(o.lv=o.lv||{})[k]={ms:num(x.ms),beat:[0,1,2].map(i=>num((x.beat||[])[i])),notes:tidy(x.notes,{})}}
  if(r.by)for(const m of ['sight','stream'])if(r.by[m])o.by[m]=tidy(r.by[m],{});
  // Records from before the two were kept apart: a day with only one of them is clear anyway.
  const only=Object.keys(o.ms);if(!r.by&&only.length==1&&only[0]!='single')o.by[only[0]]=tidy(r.notes,{});
  return o;
}
function add(a,b){
  if(!a)return clean(b);if(!b)return a;
  const o=clean(a);o.last=b.last||o.last;
  if(b.beat)o.beat=(o.beat||[0,0,0]).map((v,i)=>v+b.beat[i]);
  for(const m in b.ms)o.ms[m]=(o.ms[m]||0)+b.ms[m];
  const sum=(x,y)=>{for(const k in y)x[k]=(x[k]||[0,0,0,0]).map((v,i)=>v+y[k][i])};
  sum(o.notes,b.notes);for(const m in b.by||{})sum(o.by[m]=o.by[m]||{},b.by[m]);
  for(const k in b.lv||{}){const x=(o.lv=o.lv||{})[k]=o.lv[k]||noLevel(), y=b.lv[k];x.ms+=y.ms;x.beat=x.beat.map((v,i)=>v+y.beat[i]);sum(x.notes,y.notes)}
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
/* Sight reading is also kept for each stage by itself, so that a harder stage does not hide how well an easier one goes. T is the easy tunes. */
const noLevel=()=>({ms:0,beat:[0,0,0],notes:{}});
const onLevel=()=>{const r=today(), k=P&&P.title&&!P.tap?'T':$('lv').value;r.lv=r.lv||{};return r.lv[k]=r.lv[k]||noLevel()};
// Time counts while something happens: gaps of over a minute are breaks.
// Single notes and "Wait for me" are for calm practice, so they leave no trace in Progress.
const counted=()=>mode=='stream'||mode=='sight'&&!(run&&run.kind=='wait');
function touch(){
  if(!counted())return;
  const t=now(), gap=t-seen;
  if(seenMode==mode&&gap>0&&gap<60){const r=today();r.ms[mode]=(r.ms[mode]||0)+Math.round(gap*1000);if(mode=='sight')onLevel().ms+=Math.round(gap*1000);later()}
  seen=t;seenMode=mode;
}
function log(h,d,alt,right,sec){
  if(!counted()||mode=='sight'&&P&&P.tap)return; // a rhythm says nothing about knowing the notes
  const r=today(), k=h+d+(alt>0?'s':alt<0?'f':''), by=(r.by=r.by||{})[mode]=r.by[mode]||{};
  for(const o of [r.notes,by,...(mode=='sight'?[onLevel().notes]:[])]){const n=o[k]=o[k]||[0,0,0,0];n[0]++;if(right){n[1]++;if(sec!=null&&sec<60){n[2]+=Math.round(sec*1000);n[3]++}}}
  later();
}
// Saved with one fixed limit, so the numbers can be compared whatever Checking is set to.
const NEAT=.12, REACH=.4;
function logBeat(off){const r=today(), b=r.beat=r.beat||[0,0,0];i=off<-NEAT?0:off>NEAT?2:1;b[i]++;onLevel().beat[i]++;later()}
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
    delta[id]=add(rec,delta[id]);flight=null;keep();writing=false;status('Det kunne ikke gemmes på din konto lige nu. Din øvelse ligger i denne browser og bliver sendt senere.');
  }
}
let account='wait';
function status(msg){
  $('saved').textContent=msg||(account=='on'?'Du er logget ind med din Claude-konto. Din øvelse gemmes der, og kun du kan se den.'
    :account=='wait'?'Leder efter din Claude-konto…'
    :'Du er ikke logget ind her, så dine tal gemmes kun i denne browser.');
}
async function signIn(){
  if(!(self.claude&&claude.use)){account='off';return status()}
  try{
    const [db,user]=await Promise.all([claude.use('db'),claude.use('user')]), id=db&&user&&await user.id();
    if(!id){account='off';return status()}
    home=db.collection('data/users/'+id);
    const slow=setTimeout(()=>{if(!confirmed)status('Din konto er længe om at svare. Øvelsen gemmes i browseren imens.')},10000);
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
const only=(rs,m)=>rs.map(x=>({...x,beat:m=='sight'?x.beat:null,ms:x.ms[m]?{[m]:x.ms[m]}:{},notes:(x.by||{})[m]||{}}));
const atLevel=(rs,k)=>rs.map(x=>{const l=(x.lv||{})[k];return {...x,beat:l?l.beat:null,ms:l&&l.ms?{sight:l.ms}:{},notes:l?l.notes:{}}});
// Only the notes of one hand
const ofHand=(rs,h)=>h?rs.map(x=>({...x,notes:Object.fromEntries(Object.entries(x.notes).filter(([k])=>k[0]==h))})):rs;
const mins=r=>Object.values(r.ms).reduce((a,b)=>a+b,0)/60000;
const lasted=m=>m<1&&m>0?'<1 min':m<60?`${Math.round(m)} min`:`${Math.floor(m/60)} t ${Math.round(m%60)} min`;
const back=n=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-n);return dayKey(d)};
const tally=rs=>{const t=[0,0,0,0];for(const r of rs)for(const k in r.notes)r.notes[k].forEach((v,i)=>t[i]+=v);return t};
const beats3=rs=>rs.reduce((a,r)=>a.map((v,i)=>v+((r.beat||[])[i]||0)),[0,0,0]), whole3=b=>b[0]+b[1]+b[2];
const pct=(a,b)=>b?Math.round(a/b*100):null;
const LEVELS=()=>Object.fromEntries([...[...$('lv').options].map(o=>[o.value,o.text]),['T','Nemme melodier']]);
/* What each page of Progress says about itself: title, what it shows, what the numbers are made of. */
const RIGHT='»Rigtig i første forsøg« betyder, at du trykkede på den rigtige tangent i tide uden at ramme en forkert først. En node, du ikke nåede, tæller som ikke rigtig.';
const ABOUT={
  me:['Nu',()=>'Hvor svær musik du kan spille fra bladet.',()=>'Dit niveau er lavet af nye tilfældige stykker i Spil fra bladet: kun første gang du ser et stykke, og kun når du spiller det til ende i takt. Gentagelser, lette melodier, Kun rytme, Vent på mig, Enkeltnoder, Nodestrøm og Skalaer tæller ikke med her. De er din træning. Det, der driller dig, læses ud fra dine 10 nyeste stykker af den slags. Noget kommer kun på listen, når du har mødt det mindst 20 gange, og det går klart dårligere end dine andre noder på dit niveau. Det, du er sikker i, gik rigtigt mindst 9 ud af 10 gange.',
    ()=>'Du læser et niveau sikkert, når du ville ramme omkring 9 af 10 noder rigtigt i første forsøg med højre hånd ved 60 BPM. Siden ser på, hvor svært hvert stykke er: spring, korte noder, krydser og b\'er, akkorder, begge hænder og tempoet. Så sværere musik trækker dig ikke ned.'],
  line:['Min kurve',()=>'Hvordan dit niveau har flyttet sig.',()=>'Kurven er lavet af de samme stykker som dit niveau: nye tilfældige stykker i Spil fra bladet, første gang du ser dem.',
    ()=>'Niveau 3,0 betyder omkring 9 af 10 noder rigtigt i første forsøg i et typisk stykke på niveau 3 med højre hånd ved 60 BPM. Sværere noder, højere tempo og begge hænder tæller mere. Ét dårligt stykke ændrer kun lidt, så se på retningen og ikke på et enkelt punkt.'],
  now:['Overblik',()=>'Alle de noder, du øver, farvet efter, hvor godt du kan dem. Tryk på en node for at se dens tal.',p=>`${RIGHT} Tallene dækker ${p}.`,
    ()=>'Stærk er 90 % eller mere. På vej er 70 til 89 %. Skal øves er under 70 %. En node skal være prøvet mindst fire gange for at få en farve, for ét heldigt eller uheldigt forsøg siger meget lidt. Hvis flere noder ved siden af hinanden skal øves, så øv den del af nodelinjerne: Noderne dér er lette at forveksle.'],
  sides:['Stærke og svage',()=>'Dine tre bedste noder og de tre, du bør øve som de næste.',p=>`Sorteret efter, hvor tit du rammer hver node i første forsøg, blandt de noder, du har prøvet mindst fire gange. Tallene dækker ${p}.`,
    ()=>'Knapperne fører dig direkte til øvelsen: hvide tangenter i Enkeltnoder, kryds og b\'er i Spil fra bladet. Et par minutter med kun de noder hjælper mere end at spille det hele en gang til. Når en svag node når 90 %, rykker den selv over på den stærke side.'],
  notes:['Node for node',()=>'Alle de noder, du har spillet, med de svageste øverst.',(p,s)=>`${RIGHT} »8 af 10« betyder rigtig i første forsøg i 8 ud af 10 forsøg.${s=='sight'?'':' Sekunderne er den tid, du i gennemsnit bruger på at finde noden, målt i Nodestrøm.'}`,
    (p,s)=>`${s=='sight'?'':'En node kan have en høj procent og stadig være langsom. Så kan du den, men skal tænke eller tælle linjer først. Når du læser flydende, er det både rigtigt og hurtigt. '}Perioden, du vælger her, gælder også for Overblik, Stærke og svage og Rytme.`],
  stages:['Niveau for niveau',()=>'Hvordan du spiller på hvert niveau i Spil fra bladet, hvert for sig.',p=>`${RIGHT} I takt betyder højst ${NEAT} sekunder fra slaget. Tallene dækker ${p}.`,
    ()=>'Et nyt niveau er sværere, så tallene begynder lavere. Det betyder ikke, at du har glemt noderne: Se på niveauet før, så kan du se, at det stadig går godt. Omkring 90 % rigtige og 80 % i takt er et godt tidspunkt at gå videre på.'],
  beat:['Rytme',()=>'Om du spiller på slaget eller lidt før eller efter.',p=>`Hver rigtig tangent, du trykker på højst ${String(REACH).replace('.',',')} sekunder fra dens slag i Spil fra bladet, tæller med, også i Kun rytme. I takt betyder højst ${String(NEAT).replace('.',',')} sekunder fra slaget. Det er det samme, uanset hvad du har valgt under Bedømmelse. Tallene dækker ${p}.`,
    ()=>'Oftest for tidligt? Så skynder du dig, tit fordi de næste noder ser lette ud. Lyt efter klikket, og vent på det. Oftest for sent? Så leder du stadig efter tangenten, når slaget kommer. Sæt tempoet ned, og lad øjnene gå videre til den næste node, mens du holder den, du spiller. Rytmen er først blevet gemt, efter at denne side kom til, så det, du øvede før, er ikke med.'],
  facts:['Nøgletal',()=>'I dag, denne uge og sidste uge.',(p,s)=>`Tiden tæller kun, mens du spiller, og pauser på over et minut er ikke med. En uge går fra mandag til søndag, så denne uge er ikke færdig endnu.${s=='sight'?'':' Tiden til at finde en node kommer fra Nodestrøm.'}`,
    ()=>'Se på øvedage først: Ti minutter de fleste dage giver mere end én lang omgang. »Rigtig i første forsøg« kan falde, når du går videre til sværere noder eller et højere niveau. Det er helt normalt, og det stiger igen.'],
  when:['Kalender',()=>'Hvor længe du øvede hver dag. Jo mørkere dagen er, jo længere spillede du.',()=>'Tiden tæller kun, mens du spiller, og pauser på over et minut er ikke med.',
    ()=>'En dag har sin mørkeste farve fra 45 minutter. Tid i Enkeltnoder er ikke med her, for det er rolig øvelse uden tælling.'],
  trend:['Udvikling',()=>'Om du bliver bedre. De nyeste tal er til højre.',()=>'Først er der ét punkt for hver dag. Efter fire ugers øvelse er der i stedet ét punkt for hver af de seneste tolv uger.',
    ()=>'Se på linjens retning, ikke på ét punkt. En dag eller uge med lidt øvelse giver få noder at tælle, så dens tal svinger mere.']
};
const FROM={all:'Samlet fra Nodestrøm og Spil fra bladet.',stream:'Kun fra Nodestrøm.',sight:'Kun fra Spil fra bladet. Kun rytme tæller med i tiden, men ikke i noderne.'};
/* ---------- Challenges: fourteen goals with three medals each ----------
   Days, time and notes are read from the practice log. Results of a round or a piece are kept here:
   Each medal is a step up in difficulty (stage, speed, range), not in amount, except for the habits: days, weeks, time and notes.
   {got:{"run1":"2027-01-01"}, best:{goal:highest so far}, tunes:[melodies played well]} */
const GOALS='nodetraener-goals';
let goals={got:{},best:{},top:{},tunes:[]};
function goalsIn(){const s=store.read(GOALS);if(!s||typeof s!='object')return;
  for(const k in s.got||{})if((GOAL[k.slice(0,-1)]||/^(perfect|beat|both|tunes|stream|speed|row)[123]$/.test(k))&&/^[a-z]+[123]$/.test(k)&&/^\d{4}-\d\d-\d\d$/.test(s.got[k])&&!(goals.got[k]<s.got[k]))goals.got[k]=s.got[k];
  for(const k in s.best||{})if(/^[a-z]+$/.test(k))goals.best[k]=Math.max(goals.best[k]||0,num(s.best[k]));
  for(const k in s.top||{})if(/^[a-z]+(-[A-Za-z0-9]+){1,2}$/.test(k))goals.top[k]=Math.max(goals.top[k]||0,num(s.top[k]));
  if(/^\d{4}-\d\d-\d\d$/.test(s.told)&&!(goals.told>s.told))goals.told=s.told;
  if(Array.isArray(s.tunes))goals.tunes=[...new Set([...goals.tunes,...s.tunes.filter(k=>TUNES[k])])]}
const practised=()=>[...new Set(all().filter(x=>mins(x)>0).map(x=>x.day))].sort();
// Streaks. step is 1 for days and 7 for weeks from Monday. One that ended yesterday, or last week, can still be kept.
const plusDays=(k,n)=>{const d=fromKey(k);d.setHours(12);d.setDate(d.getDate()+n);return dayKey(d)}, monday=k=>plusDays(k,-((fromKey(k).getDay()+6)%7));
function chain(step){
  const here=step==7?monday(dayKey()):dayKey();let top=0,n=0,was='';
  for(const d of step==7?[...new Set(practised().map(monday))]:practised())if(d<=here){n=was&&plusDays(was,step)==d?n+1:1;top=Math.max(top,n);was=d}
  return {top,now:was==here||was&&plusDays(was,step)==here?n:0,done:was==here};
}
const longestRun=()=>chain(1).top;
function streaks(){
  const d=chain(1), w=chain(7), on=new Set(practised()), m=monday(dayKey()), week=[0,1,2,3,4,5,6].map(i=>plusDays(m,i)), names=['man','tir','ons','tor','fre','lør','søn'];
  const box=(s,name,say,more='')=>`<div class="${s.done?'lit':''}"><span class="fire" aria-hidden="true">🔥</span><strong>${s.now}</strong><div><b>${name}</b><small>${say}${s.top>s.now?` Din bedste er ${s.top}.`:''}</small></div>${more}</div>`;
  const html=box(d,d.now==1?'dag i træk':'dage i træk',d.done?'Du har øvet i dag.':d.now?'Spil Nodestrøm, eller Spil fra bladet i takt, for at holde den i gang.':'Spil Nodestrøm, eller Spil fra bladet i takt, for at begynde.',
      `<div class="wk" role="img" aria-label="${week.filter(k=>on.has(k)).length} af 7 dage i denne uge">${week.map((k,i)=>`<span class="${on.has(k)?'on':''}${k==dayKey()?' now':''}"><i></i>${names[i][0].toUpperCase()}</span>`).join('')}</div>`)+
    box(w,w.now==1?'uge i træk':'uger i træk',w.done?'Ugen tæller med. Én dag er nok.':w.now?'Øv i denne uge for at holde den i gang.':'Én dag med øvelse er nok til at begynde.');
  for(const i of ['mstreak','gstreak'])$(i).innerHTML=html;
  const f=$('flame');f.hidden=!d.now;f.className=d.done?'lit':'';f.innerHTML=`<span class="fire" aria-hidden="true">🔥</span>${d.now}`;
  const say=d.now==1?'1 dag i træk':`${d.now} dage i træk`;f.title=say;f.setAttribute('aria-label',say);
  streaks.day=dayKey();return d;
}
const newDay=()=>{if(!document.hidden&&streaks.day!=dayKey()){streaks();dailyText()}};setInterval(newDay,30000);document.addEventListener('visibilitychange',newDay);
function surely(){const s={};for(const x of all())if(x.day>back(30))for(const k in x.notes){const n=s[k]=s[k]||[0,0];n[0]+=x.notes[k][0];n[1]+=x.notes[k][1]}return Object.values(s).filter(([a,b])=>a>=10&&b/a>=.9).length}
const best=k=>()=>goals.best[k]||0, toStream=o=>n=>{$('fkind').value='one';for(const k in o)$(k).value=typeof o[k]=='function'?o[k](n):o[k];labels();save();show('stream')};
// Opens Sight reading so that the medal can be won: with the beat, and long enough.
const winnable=(set,bars=0)=>toPiece({pace:'beat',...set,...(+$('bars').value<bars?{bars:String(bars)}:{})});
const onStage=(n,more={},bars=8)=>winnable({tune:'random',lv:String(Math.max(n,$('lv').value)),bpm:String(Math.max(60,$('bpm').value)),...more},bars);
// Whether a familiar melody is played well enough for bronze (any hand), silver (both) or gold (both at 90 BPM)
const sung=(k,i)=>(i?['B']:['R','L','T','B']).some(h=>(goals.top[['tune',k,h].join('-')]||0)>=(i>1?90:60));
// id: [name, the three targets, what to do, how far now, unit in "3 of 7", where the button goes]
const GOAL={
  run:['Dag efter dag',[3,7,30],n=>`Øv ${n} dage i træk.`,longestRun,n=>String(n),()=>show('menu')],
  weeks:['Uge efter uge',[2,8,26],n=>`Øv ${n} uger i træk.`,()=>chain(7).top,n=>String(n),()=>show('menu')],
  time:['Tid ved klaveret',[1,5,20],n=>`Spil i ${n==1?'én time':n+' timer'} i alt.`,()=>all().reduce((a,x)=>a+mins(x),0)/60,n=>(Number.isInteger(n)?n:n.toFixed(1).replace('.',','))+' t',()=>show('menu')],
  right:['Noder rigtige i første forsøg',[500,2500,10000],n=>`Få ${n} noder rigtige i første forsøg.`,()=>tally(all())[1],n=>String(n),()=>show('menu')],
  known:['Noder, du kan',[5,12,20],n=>`Kend ${n} forskellige noder: rigtige i første forsøg 9 ud af 10 gange i mindst 10 forsøg.`,surely,n=>String(n),toStream({flen:'20'})],
  clean:['En ren strøm',[20,20,40],(n,i)=>['Få alle noder rigtige i første forsøg i en runde på 20 noder omkring midter-C med begge nøgler.','Få alle noder rigtige i første forsøg i en runde på 20 noder på hele systemet med begge nøgler.','Få alle noder rigtige i første forsøg i en runde på 20 noder på hele systemet med begge nøgler ved 40 noder i minuttet.'][i],i=>goals.best[i?'cleanall':'cleannear']||0,n=>n+'/min',(n,i)=>toStream({flen:'20',fclef:'B',range:i?'all':'near',leap:'0',spd:String(Math.max(n,$('spd').value))})()],
  quick:['Hurtige øjne',[20,36,50],n=>`Få 90 % rigtige i første forsøg ved ${n} noder i minuttet på hele systemet med begge nøgler.`,()=>goals.top['flow-B-all']||0,n=>n+'/min',n=>toStream({flen:'20',fclef:'B',range:'all',leap:'0',spd:String(n)})()],
  chain:['Uden fejl',[20,20,50],(n,i)=>i?`Fang ${n} noder i træk på hele systemet med begge nøgler ved mindst 30 noder i minuttet.`:`Fang ${n} noder i træk omkring midter-C med begge nøgler.`,i=>goals.best[i?'rowall':'rownear']||0,n=>String(n),(n,i)=>toStream({flen:'0',fclef:'B',range:i?'all':'near',leap:'0',spd:String(Math.max(i?30:0,$('spd').value))})()],
  stage:['Op ad niveauerne',[2,4,6],n=>`Spil 90 % rigtigt i et tilfældigt stykke på mindst 8 takter på niveau ${n} ved mindst 60 BPM.`,best('stage'),n=>String(n),n=>onStage(n)],
  flawless:['Perfekte stykker',[1,3,5],n=>`Spil et tilfældigt stykke på mindst niveau ${n} uden fejl og i takt. Mindst 8 takter og mindst 60 BPM.`,best('flawless'),n=>String(n),n=>onStage(n)],
  intime:['På slaget',[2,4,6],n=>`Spil 90 % rigtigt og 90 % af noderne i takt på mindst niveau ${n}. Mindst 20 noder og mindst 60 BPM.`,best('intime'),n=>String(n),n=>{for(const b of [8,12,16,24]){onStage(n,{},b);if(P.real.length>=22)break}}],
  pair:['To hænder på én gang',[1,3,5],n=>`Spil 90 % rigtigt med begge hænder i et tilfældigt stykke på mindst niveau ${n}. Mindst 8 takter og mindst 60 BPM.`,best('pair'),n=>String(n),n=>onStage(n,{hands:'B'})],
  songs:['Sangbogen',[5,5,5],(n,i)=>['Spil 90 % rigtigt i alle fem kendte melodier, uanset hånd.','Spil 90 % rigtigt i alle fem kendte melodier med begge hænder.','Spil 90 % rigtigt i alle fem kendte melodier med begge hænder ved 90 BPM.'][i],i=>Object.keys(TUNES).filter(k=>sung(k,i)).length,n=>String(n),(n,i)=>winnable({tune:Object.keys(TUNES).find(k=>!sung(k,i))||'ode',...(i?{hands:'B'}:{}),bpm:String(Math.max(i>1?90:60,$('bpm').value))})],
  steps:['Felt for felt',[10,50,150],n=>`Udfyld ${n} felter i tabellerne under Felt for felt.`,()=>stepsDone(),n=>String(n),()=>{$('g-stages').checked=true;goalView()}]
};
const HABIT=['run','weeks','time','right'];
/* ---------- Square by square: tables to fill in, one square for each step ----------
   goals.top keeps the best value for a row: a square is done when that value reaches what the square asks for.
   So a faster tempo, or a longer piece, also fills in the easier squares before it. */
const optsOf=id=>[...$(id).options].map(o=>[o.value,o.text]), bpms=a=>a.map(n=>[n,String(n)]);
const HANDS=optsOf('hands');
let gridHand='R';
// id: [name, what to do, what the columns are, rows, columns, key of a square, what it asks for, how to open it]
const GRIDS={
  stages:['Niveauer og tempo','Spil 90 % rigtigt i et tilfældigt stykke på mindst 8 takter. Et hurtigere tempo udfylder også de langsommere.','BPM',()=>optsOf('lv'),bpms([60,70,80,90,100,120]),(r)=>['stage',gridHand,r].join('-'),(r,c)=>c,(r,c)=>winnable({tune:'random',lv:r,hands:gridHand,bpm:String(c)},8)],
  scales:['Alle skalaer','Spil 90 % rigtigt i et tilfældigt stykke i skalaen, på mindst 8 takter og ved mindst 60 BPM. Du vælger selv niveauet.','',()=>optsOf('scale').filter(x=>KEYS[x[0]]),HANDS.filter(x=>x[0]!='T'),(r,c)=>['scale',r,c].join('-'),()=>60,(r,c)=>winnable({tune:'random',scale:r,hands:c,bpm:String(Math.max(60,$('bpm').value))},8)],
  flow:['Nodestrøm','Få 90 % rigtige i første forsøg i en runde med mindst 20 noder. En højere fart udfylder også de langsommere.','noder i minuttet',()=>['R','L','B'].map(v=>optsOf('fclef').find(x=>x[0]==v)).flatMap(([v,n])=>optsOf('range').filter(x=>PRESET[x[0]]).map(([w,m])=>[v+'-'+w,`${n}: ${m}`])),bpms([20,30,40,50,60,70]),r=>['flow',r].join('-'),(r,c)=>c,(r,c)=>{const [v,w]=r.split('-');$('reach').value=PRESET[w].join();toStream({fclef:v,range:w,flen:'20',leap:'0',spd:String(c)})()}],
  tunes:['Kendte melodier','Spil 90 % rigtigt i hele melodien ved mindst 60 BPM.','',()=>Object.keys(TUNES).map(k=>[k,TUNES[k].name]),HANDS,(r,c)=>['tune',r,c].join('-'),()=>60,(r,c)=>winnable({tune:r,hands:c,bpm:String(Math.max(60,$('bpm').value))})],
  long:['Lange stykker','Spil 90 % rigtigt i et langt tilfældigt stykke ved mindst 60 BPM. Det træner øjnene i at blive ved med at bevæge sig.','Takter',()=>optsOf('lv'),bpms([12,16,20,24]),r=>['long',r].join('-'),(r,c)=>c,(r,c)=>winnable({tune:'random',lv:r,bars:String(c),bpm:String(Math.max(60,$('bpm').value))})],
  beats:['Rytme','Tryk 90 % rigtigt i Kun rytme, med mindst 8 takter.','BPM',()=>optsOf('meter').flatMap(([v,n])=>[['1','Lange og korte noder'],['3','Ottendedelsnoder'],['4','Punkteringer og pauser']].map(([w,m])=>[v+'-'+w,`${n}: ${m}`])),bpms([60,80,100,120]),r=>['beat',r].join('-'),(r,c)=>c,(r,c)=>{const [v,w]=r.split('-');winnable({tune:'rhythm',meter:v,lv:w,bpm:String(c)},8)}]
};
const reached=(k,v)=>{goals.top[k]=Math.max(goals.top[k]||0,v)};
function gridCells(id,all){ // every square of a table: [row, column, done, hand]
  const [,,,rows,cols,key,need]=GRIDS[id], was=gridHand, out=[];
  for(const h of id=='stages'&&all?HANDS.map(x=>x[0]):[was]){gridHand=h;rows().forEach(([r],i)=>cols.forEach(([c],j)=>out.push({r,c,i,j,h,done:(goals.top[key(r,c)]||0)>=need(r,c)})))}
  gridHand=was;return out;
}
function stepsDone(){return Object.keys(GRIDS).reduce((a,id)=>a+gridCells(id,true).filter(x=>x.done).length,0)}
function gridView(id){
  const [name,what,unit,rows,cols]=GRIDS[id], cells=gridCells(id), todo=cells.filter(x=>!x.done).sort((a,b)=>a.i+a.j-b.i-b.j||a.i-b.i)[0], n=cells.filter(x=>x.done).length, R=rows();
  $('glist').innerHTML=`${id=='stages'?`<div class="pick" role="group" aria-label="Hænder">${HANDS.map(([v,t])=>`<button type="button" data-hand="${v}" aria-pressed="${v==gridHand}">${t}</button>`).join('')}</div>`:''}
  <p class="big"><b>${n}</b> af ${cells.length} er klaret.</p>
  <table class="steps" style="--n:${cols.length}"><thead><tr><td>${unit}</td>${cols.map(c=>`<th scope="col">${c[1]}</th>`).join('')}</tr></thead><tbody>${R.map(([r,t],i)=>`<tr><th scope="row">${t}</th>${cols.map((c,j)=>{const x=cells[i*cols.length+j];return `<td><button type="button" data-cell="${i},${j}" class="${x.done?'done':x==todo?'next':''}" aria-label="${t}, ${c[1]} ${unit}${x.done?', klaret':''}">${x.done?'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>':''}</button></td>`}).join('')}</tr>`).join('')}</tbody></table>
  ${todo?`<div class="row"><button type="button" class="hear dark" data-cell="${todo.i},${todo.j}">Næste: ${R[todo.i][1]}, ${cols[todo.j][1]} ${unit=='Takter'?' takter':' '+unit}</button></div><small class="tip">Tryk på et felt for at begynde der.</small>`:'<p>Alt er klaret. Flot spillet!</p>'}`;
}
goalsIn();
const METAL=['Bronze','Sølv','Guld'], medal=(i,got)=>`<svg class="medal${got?' got'+i:''}" viewBox="0 0 24 30" aria-hidden="true"><path d="M7 1h4l2 9H9zM17 1h-4l-2 9h4z" fill="currentColor" opacity=".55"/><circle cx="12" cy="19" r="9" ${got?'fill="currentColor"':'fill="none" stroke="currentColor" stroke-width="2"'}/>${got?'<path d="M8 19.3l3 3 5.2-6" fill="none" stroke="#fff" stroke-width="2.2"/>':''}</svg>`;
// Gives the medals that have been reached and returns the new ones.
function award(){
  goalsIn();const fresh=[];
  for(const id in GOAL){GOAL[id][1].forEach((n,i)=>{const k=id+(i+1);if(GOAL[id][3](i)>=n&&!goals.got[k]){goals.got[k]=dayKey();fresh.push([id,i,n])}})}
  store.write(GOALS,goals);return fresh;
}
function cheer(){
  const news=stepsDone()-(cheer.had??0), won=award(), top=won.filter(([id,i])=>!won.some(([o,j])=>o==id&&j>i));const d=streaks(), day=d.done&&d.now>1&&goals.told!=dayKey();if(day){goals.told=dayKey();store.write(GOALS,goals)}if(!top.length&&!day&&news<=0)return;
  cheer.had=stepsDone();const box=$('won');box.innerHTML=(day?`<span><span class="fire" aria-hidden="true" style="margin:0;font-size:22px">🔥</span><span style="display:block;margin:0"><b>${d.now} dage i træk</b>Godt gået. Vi ses i morgen!</span></span>`:'')+top.slice(0,3).map(([id,i,n])=>`<span>${medal(i+1,true)}<span style="display:block;margin:0"><b>${METAL[i]}: ${GOAL[id][0]}</b>${GOAL[id][2](n,i)}</span></span>`).join('')+(news>0?`<span>${medal(0,true)}<span style="display:block;margin:0"><b>Felt for felt</b>${news==1?'Ét nyt felt er udfyldt.':`${news} nye felter er udfyldt.`}</span></span>`:'')+(top.length>3?`<small style="display:block;margin-top:8px">og ${top.length-3} mere</small>`:'');
  box.style.bottom=Math.max(12,innerHeight-document.querySelector('main').getBoundingClientRect().bottom+12)+'px';box.hidden=false;clearTimeout(cheer.t);cheer.t=setTimeout(()=>box.hidden=true,8000);
}
$('flame').addEventListener('click',()=>{show('goals');save()});
$('won').addEventListener('click',()=>{$('won').hidden=true;show('goals');save()});
const raise=(k,v)=>{goals.best[k]=Math.max(goals.best[k]||0,v)};
function goalRound(k,n){
  goalsIn();cheer.had=stepsDone();
  if(n>=20){const part=Math.floor(k.clean/n*100);if(part>=100&&k.hands.length>1&&PRESET[k.range])for(const w of k.range=='all'?['near','all']:['near'])raise('clean'+w,k.slow);if(part>=90){if(PRESET[k.range])reached(['flow',k.hands.length>1?'B':k.hands[0],k.range].join('-'),k.slow)}}
  cheer();
}
function goalPiece(k,hit,good){
  goalsIn();cheer.had=stepsDone();
  const n=P.seg.length;if(!k.used||n<P.real.length)return cheer();
  if(P.tap){if(P.bars>=8&&P.seg.filter(x=>x.st=='hit').length>=n*.9&&k.wrong<=n*.1){goalsIn();const lv=+$('lv').value;reached(['beat',P.per,lv<3?1:Math.min(lv,4)].join('-'),k.bpm)}return cheer()}
  const right=P.seg.filter(x=>x.st=='hit'&&!x.slip).length/n, spb=60/k.bpm;
  const real=!P.title&&P.bars>=8&&k.bpm>=60, on=+$('lv').value;
  goalsIn();if(good&&real)raise('flawless',on);
  if(right>=.9){
    if(n>=20&&real&&P.seg.filter(x=>x.st=='hit'&&Math.abs(x.on-x.t)*spb<=NEAT).length>=n*.9)raise('intime',on);
    if(P.title){const id=Object.keys(TUNES).find(x=>TUNES[x].name==P.title);if(id&&!goals.tunes.includes(id))goals.tunes.push(id)}
    else if(P.bars>=8&&k.bpm>=60)raise('stage',+$('lv').value);
    const h=P.turns?'T':P.hands.length>1?'B':P.hands[0], lv=$('lv').value;
    if(k.bpm>=60){
      if(P.title){const id=Object.keys(TUNES).find(x=>TUNES[x].name==P.title);if(id)reached(['tune',id,h].join('-'),k.bpm)}
      else if(P.bars>=8){reached(['stage',h,lv].join('-'),k.bpm);reached(['long',lv].join('-'),P.bars);const s=Object.keys(KEYS).find(x=>KEYS[x].name==P.key.name);if(s)reached(['scale',s,h].join('-'),k.bpm)}
    }
    if(P.hands.length>1&&!P.turns&&real)raise('pair',on);
  }
  cheer();
}
function goalCard(id,button){
  const [name,to,what,have,unit]=GOAL[id], i=to.findIndex((n,i)=>!goals.got[id+(i+1)]), now=have(Math.max(0,i)), n=to[i];
  return `<div class="goal"><div><b>${name}</b></div><div class="medals" role="img" aria-label="${to.filter((n,i)=>goals.got[id+(i+1)]).length} af 3 medaljer">${to.map((n,i)=>medal(i+1,goals.got[id+(i+1)])).join('')}</div>
  <small style="grid-column:1/-1">${i<0?'Alle tre medaljer er vundet!':`${METAL[i]}: ${what(n,i)}`}</small>${i<0?'':`<div class="gbar"><i style="--w:${Math.min(100,now/n*100)}%"></i><span>${unit(id=='time'?Math.floor(now*10)/10:now).replace('/min','')} af ${unit(n)}</span></div>`}${button&&i>=0?`<button type="button" class="hear" data-goal="${id}">Prøv den</button>`:''}</div>`;
}
const GTEXT=$('gtext2').textContent;
function goalView(){
  const v=radio('gview'), grid=GRIDS[v];$('gtitle').textContent=grid?grid[0]:'Udfordringer';$('gtext2').textContent=grid?grid[1]:GTEXT;$('gmore').hidden=$('gstreak').hidden=!!grid;if(grid)return gridView(v);
  const part=id=>{const [,to,,have]=GOAL[id], i=to.findIndex((n,i)=>!goals.got[id+(i+1)]);return i<0?-1:Math.min(.99,have(i)/to[i])};
  const ids=Object.keys(GOAL), won=ids.reduce((a,id)=>a+GOAL[id][1].filter((n,i)=>goals.got[id+(i+1)]).length,0), near=ids.filter(id=>part(id)>=0&&!HABIT.includes(id)).sort((a,b)=>part(b)-part(a)).slice(0,3);
  $('glist').innerHTML=`<p class="big"><b>${won}</b> af ${ids.length*3} medaljer vundet.</p>${near.length?`<h3>Tættest på lige nu</h3><div class="near">${near.map(id=>goalCard(id,true)).join('')}</div>`:''}<h3>Kunnen</h3><div class="goals">${ids.filter(id=>!near.includes(id)&&!HABIT.includes(id)).map(id=>goalCard(id)).join('')}</div><h3>Vaner</h3><div class="goals">${HABIT.map(id=>goalCard(id)).join('')}</div>`;
}
$('goals').addEventListener('change',e=>{if(e.target.name=='gview'){goalView();document.querySelector('main').scrollTop=0}});
$('goals').addEventListener('click',e=>{
  const h=e.target.closest('[data-hand]'), c=e.target.closest('[data-cell]');
  if(h){gridHand=h.dataset.hand;goalView();$('glist').querySelector(`[data-hand="${gridHand}"]`).focus();return}
  if(c){const [,,,rows,cols,,,go]=GRIDS[radio('gview')], [i,j]=c.dataset.cell.split(',');return go(rows()[i][0],cols[j][0])}
  const b=e.target.closest('[data-goal]');if(!b)return;const [,to,,,,go]=GOAL[b.dataset.goal], i=to.findIndex((n,i)=>!goals.got[b.dataset.goal+(i+1)]);go(to[i],i)});
let month=null;
const EMPTY=$('empty').textContent;
const noteName=k=>nameD(+k.slice(1,3))+(k[3]=='s'?'♯':k[3]=='f'?'♭':'')+Math.floor(k.slice(1,3)/7);
// the simplest scale that uses a sharp or flat
const scaleWith=k=>{const d=+k.slice(1,3)%7;return k[3]=='s'?(d==3?'G':'D'):d==6?'F':'Bb'};
const COMMON=['now','sides','notes','facts','when','trend'], PAGES={all:['me',...COMMON],stream:COMMON,sight:['line','stages','beat',...COMMON]};
function report(){
  const src=radio('src');for(const x of document.querySelectorAll('[name=view]'))x.parentNode.hidden=!PAGES[src].includes(x.value);if(!PAGES[src].includes(radio('view')))$('v-'+PAGES[src][0]).checked=true;
  const every=all(), view=radio('view'), byDay={};
  for(const v of ['me','line2'])$(v).hidden=v!={me:'me',line:'line2'}[view];
  if(view=='me'||view=='line'){
    for(const i of ['now','sides','stages','beat','facts','notes','trend','when','when2','keepbox','empty','mixed','older'])$(i).hidden=true;
    const [title,text,made,deep]=ABOUT[view];$('atitle').textContent=title;$('atext').textContent=text();$('amade').textContent=made();$('adeep').textContent=deep();if(report.view!=view)$('amore').open=false;report.view=view;
    return view=='me'?meView():lineView();
  }
  // the stages with practice, and the one chosen
  {const has=Object.keys(LEVELS()).filter(k=>every.some(x=>(x.lv||{})[k])), was=report.to??$('plv').value;report.to=null;
  $('plv').innerHTML=`<option value="">Alle niveauer</option>${has.map(k=>`<option value="${k}">${LEVELS()[k]}</option>`).join('')}`;$('plv').value=has.includes(was)?was:'';}
  const lvl=src=='sight'&&view!='stages'?$('plv').value:'', ph=['now','sides','notes','trend'].includes(view)?$('phand').value:'';
  const rs=ofHand(lvl?atLevel(every,lvl):src=='all'?every:only(every,src),ph);
  $('plvbox').hidden=src!='sight'||view=='stages'||view=='when';$('phbox').hidden=!['now','sides','notes','trend'].includes(view);$('perbox').hidden=!['now','sides','beat','notes','stages'].includes(view);
  $('older').hidden=!(view=='stages'||lvl)||!every.some(x=>x.ms.sight&&!x.lv);
  $('mixed').hidden=src=='all'||!every.some(x=>tally([x])[0]>Object.values(x.by||{}).reduce((a,n)=>a+tally([{notes:n}])[0],0));
  for(const r of rs)byDay[r.day]=(byDay[r.day]||0)+mins(r);
  const some=rs.some(r=>mins(r)>0||Object.keys(r.notes).length);
  $('empty').hidden=some;$('empty').textContent=src=='all'?EMPTY:`Her er ikke noget fra ${src=='stream'?'Nodestrøm':'Spil fra bladet'} endnu. Spil en runde, så kommer det af sig selv.`;for(const v of ['now','sides','stages','beat','facts','notes','trend'])$(v).hidden=!some||v!=view;
  $('when2').hidden=!some&&!lvl&&!ph||['perbox','plvbox','phbox'].every(i=>$(i).hidden);$('when').hidden=view!='when';$('keepbox').hidden=view!='when';
  {const [title,text,made,deep]=ABOUT[view], span={1:'kun i dag',7:'de sidste 7 dage',30:'de sidste 30 dage',all:'alt, hvad du har øvet'}[$('period').value];
  $('atitle').textContent=title;$('atext').textContent=text();$('amade').textContent=`${view=='stages'?FROM.sight:lvl?`Kun fra Spil fra bladet, ${LEVELS()[lvl]}.`:FROM[src]} ${made(span,src)}`;$('adeep').textContent=deep(span,src);if(report.view!=view)$('amore').open=false;report.view=view}
  // key figures
  // calendar weeks from Monday, this one beside the last one
  const dow=(new Date().getDay()+6)%7, wk=rs.filter(r=>r.day>=back(dow)), pw=rs.filter(r=>r.day>=back(dow+7)&&r.day<back(dow));
  let run=0;for(let i=byDay[back(0)]?0:1;byDay[back(i)];i++)run++;
  const sum=x=>x.reduce((s,r)=>s+mins(r),0), none='<span class="none">–</span>';
  const date=k=>{const [y,m,d]=k.split('-');return new Date(y,m-1,d).toLocaleDateString('da-DK',{day:'numeric',month:'short'})};
  const figures=x=>{const a=tally(x);return [sum(x)?lasted(sum(x)):none,`${new Set(x.filter(r=>byDay[r.day]>0).map(r=>r.day)).size} af 7`,a[0]?pct(a[1],a[0])+' %':none,a[3]?(a[2]/a[3]/1000).toFixed(1).replace('.',',')+' s':none,whole3(beats3(x))?pct(beats3(x)[1],whole3(beats3(x)))+' %':none]};
  const T=figures(rs.filter(r=>r.day==back(0))), A=figures(wk), B=figures(pw);T[1]=none;const  what=['Øvetid','Øvedage','Rigtig i første forsøg','Tid til at finde en node','I takt'], rowsOf={all:[0,1,2,3,4],stream:[0,1,2,3],sight:[0,1,2,4]}[src];
  $('facts').innerHTML=`<table><thead><tr><td></td><th scope="col">I dag</th><th scope="col">Denne uge<small>${date(back(dow))} til i dag</small></th><th scope="col">Sidste uge<small>${date(back(dow+7))} til ${date(back(dow+1))}</small></th></tr></thead><tbody>${rowsOf.map(i=>`<tr><th scope="row">${what[i]}</th><td>${T[i]}</td><td>${A[i]}</td><td>${B[i]}</td></tr>`).join('')}</tbody></table>
    <p>I alt har du øvet i <b>${lasted(sum(rs))}</b> på <b>${plural(Object.keys(byDay).filter(d=>byDay[d]>0).length,'day')}</b>. ${run?`Du har øvet <b>${plural(run,'day')}</b> i træk.${run>1?' <span class="fire" aria-hidden="true">🔥</span>':''}`:'Øv i dag for at begynde en række af dage i træk.'}</p>`;
  // calendar
  const m=month||(month=new Date(new Date().getFullYear(),new Date().getMonth(),1)), y=m.getFullYear(), mo=m.getMonth(), lead=(m.getDay()+6)%7, len=new Date(y,mo+1,0).getDate();
  $('mname').textContent=m.toLocaleDateString('da-DK',{month:'long',year:'numeric'});
  let cells=['man','tir','ons','tor','fre','lør','søn'].map(d=>`<b>${d}</b>`).join('')+'<i></i>'.repeat(lead), tot=0;
  for(let d=1;d<=len;d++){
    const k=dayKey(new Date(y,mo,d)), v=byDay[k]||0;tot+=v;
    cells+=`<div class="${k==dayKey()?'now':''}" style="--p:${v?Math.round(12+38*Math.min(1,v/45)):0}%" title="${k}: ${v?lasted(v):'ikke øvet'}"><span>${d}</span>${v?`<em>${v<60?Math.max(1,Math.round(v))+'m':Math.floor(v/60)+'t '+Math.round(v%60)+'m'}</em>`:''}</div>`;
  }
  $('cal').innerHTML=cells;$('mtotal').textContent=tot?`${lasted(tot)} i denne måned`:'Ikke øvet i denne måned';
  $('mnext').disabled=y==new Date().getFullYear()&&mo==new Date().getMonth();
  if(!some)return;
  // One point a day in the first four weeks of practice, after that one a week for the last twelve weeks
  const mon=new Date();mon.setHours(12,0,0,0);mon.setDate(mon.getDate()-(mon.getDay()+6)%7);
  const first=rs.filter(r=>mins(r)>0||Object.keys(r.notes).length).map(r=>r.day).sort()[0], daily=first>back(28), size=daily?1:7, count=daily?Math.max(7,[...Array(28)].findIndex((_,i)=>back(i)<=first)+1):12;
  const steps=[...Array(count)].map((_,i)=>{const s=daily?new Date():new Date(mon);s.setHours(12,0,0,0);s.setDate(s.getDate()-size*(count-1-i));const e=new Date(s);e.setDate(e.getDate()+size);const w=rs.filter(r=>r.day>=dayKey(s)&&r.day<dayKey(e));return {s:date(dayKey(s)),m:sum(w),t:tally(w),b:beats3(w),on:dayKey(e)>first&&(i<count-1||sum(w)>0)}});
  GRAPHS.length=0;
  const chart=(title,why,val,txt,max,full=txt)=>{GRAPHS.push({title,full,vs:steps.map(val),at:steps.map(x=>x.s),txt,max,daily});return `<figure><figcaption>${title}</figcaption><p>${why}</p><div class="plot" data-g="${GRAPHS.length-1}"></div></figure>`};
  $('charts').innerHTML=chart('Minutter øvet','Spilletid uden pauser.',w=>w.on?w.m:null,v=>v>0&&v<1?'<1':String(Math.round(v)),0,lasted)
    +chart('Rigtig i første forsøg','Hvor stor en del af noderne du ramte uden fejl. Højere er bedre.',w=>pct(w.t[1],w.t[0]),v=>v+' %',100)
    +(src=='sight'?'':chart('Sekunder til at finde en node','Hvor lang tid der i gennemsnit går, fra en node er den næste, til du trykker på den, i Nodestrøm. Lavere er bedre.',w=>w.t[3]?w.t[2]/w.t[3]/1000:null,v=>v.toFixed(1).replace('.',','),0,v=>v.toFixed(1).replace('.',',')+' s'));
  // early, in time and late, as one bar in the order they happen
  {const p=$('period').value, b=beats3(rs.filter(r=>p=='all'||r.day>back(+p))), all=whole3(b), s=b.map(v=>pct(v,all)), lean=Math.abs(b[0]-b[2])/all;
  $('beat').innerHTML=!all?`<p>${src=='stream'?'Nodestrøm har ingen takt. Vælg Det hele eller Spil fra bladet for at se din rytme.':'Her er ikke noget endnu. Spil et stykke i Spil fra bladet, hvor du følger takten, så kommer din rytme af sig selv.'}</p>`
    :`<p class="big">${s[1]} % i takt. ${all<20?'Spil lidt mere for at se et mønster.':s[1]>=90?'Du holder takten godt.':lean<.08?'Du kommer lige så tit for tidligt som for sent.':b[0]>b[2]?'Når du ikke rammer slaget, kommer du oftest for tidligt.':'Når du ikke rammer slaget, kommer du oftest for sent.'}</p>
    ${chart('I takt','Hvor stor en del af dine rigtige noder der faldt i takten. Højere er bedre.',w=>whole3(w.b)?pct(w.b[1],whole3(w.b)):null,v=>v+' %',100)}
    <div class="beatkey"><span><b>${s[0]} %</b> for tidligt</span><span><b>${s[1]} %</b> i takt</span><span><b>${s[2]} %</b> for sent</span></div>
    <p>${plural(all,'note')} spillet i takt med stykket.</p>`}
  // the stages beside each other
  if(view=='stages'){const p=$('period').value, x=every.filter(r=>p=='all'||r.day>back(+p)), S=LEVELS(), ls=Object.keys(S).map(k=>[k,atLevel(x,k)]).filter(([,q])=>q.some(r=>mins(r)>0||tally([r])[0])), cell=(v,n)=>v==null?'<td class="none">–</td>':`<td><b>${v}%</b><span class="track"><u style="width:${v}%"></u></span></td>`;
  $('stages').innerHTML=ls.length?`<table><thead><tr><td></td><th scope="col">Rigtig i første forsøg</th><th scope="col">I takt</th><th scope="col">Noder</th><th scope="col">Tid</th></tr></thead><tbody>${ls.map(([k,q])=>{const a=tally(q), b=beats3(q);return `<tr><th scope="row"><button type="button" data-lv="${k}">${S[k]}</button></th>${cell(pct(a[1],a[0]))}${cell(pct(b[1],whole3(b)))}<td>${a[0]}</td><td>${lasted(sum(q))}</td></tr>`}).join('')}</tbody></table><p>Tryk på et niveau for at se dets noder.</p>`:'<p>Her er ikke noget i denne periode endnu. Spil et stykke i Spil fra bladet i takt, så udfyldes niveauet af sig selv.</p>'}
  plots();
  // how each note goes in the chosen period
  const p=$('period').value, from=p=='all'?'':back(+p), n={};
  for(const r of rs)if(r.day>from)for(const k in r.notes)n[k]=(n[k]||[0,0,0,0]).map((v,i)=>v+r.notes[k][i]);
  const share=k=>pct(n[k][1],n[k][0]), many=k=>n[k]&&n[k][0]>=4, side=h=>h=='R'?'G':'F';
  const level=(v,min=4)=>!v||v[0]<min?'new':v[1]/v[0]>=.9?'good':v[1]/v[0]>=.7?'mid':'bad';
  const ks=Object.keys(n), good=ks.filter(k=>level(n[k])=='good').sort((a,b)=>share(b)-share(a)||n[b][0]-n[a][0]), bad=ks.filter(k=>many(k)&&level(n[k])!='good').sort((a,b)=>share(a)-share(b)||n[b][0]-n[a][0]);
  const hand=h=>ks.filter(k=>k[0]==h).reduce((a,k)=>a.map((v,i)=>v+n[k][i]),[0,0,0,0]), R=hand('R'), L=hand('L');
  const chip=k=>`<button type="button" class="k-${level(n[k])}" data-k="${k}"><span>${noteName(k)} i ${side(k[0])}‑nøglen, ${share(k)} %</span></button>`;
  $('good').innerHTML=good.length?`<div class="chips">${good.slice(0,3).map(chip).join('')}</div>`:'<p>Ingen node er på 90 % endnu. En node skal prøves mindst fire gange.</p>';
  $('weak').innerHTML=bad.length?`<div class="chips">${bad.slice(0,3).map(chip).join('')}</div>`:`<p>${good.length?'Ikke noget lige nu. Prøv hele nodesystemet eller et højere niveau.':'Spil hver node mindst fire gange for at se det her.'}</p>`;
  const top3=bad.slice(0,3), white=top3.filter(k=>k.length==3), black=top3.find(k=>k.length>3);
  report.drill=white;$('drill').hidden=!white.length;$('drill').textContent=black&&white.length?`Øv ${white.map(noteName).join(' og ')}`:'Øv dem';
  report.black=black;$('inscale').hidden=!black;
  if(black){const s=scaleWith(black);$('inscale').textContent=`Øv ${noteName(black)} i ${KEYS[s].name}`}
  // one sentence that sums it up
  const rp=pct(R[1],R[0]), lp=pct(L[1],L[0]), both=R[0]>=8&&L[0]>=8, gap=both?Math.abs(rp-lp):0;
  $('verdict').textContent=[bad.length?`Øv især ${noteName(bad[0])} i ${side(bad[0][0])}‑nøglen: ${share(bad[0])} % rigtige i første forsøg.`:good.length?'Du er stærk i alle de noder, du har spillet nok.':'Bliv ved med at spille. Efter fire forsøg på en node kan du se, hvor godt du kan den.',
    gap>=8?`Du har sværere ved ${rp<lp?'G':'F'}‑nøglen end ${rp<lp?'F':'G'}‑nøglen.`:both?'Du er omtrent lige god til de to nøgler.':''].filter(Boolean).join(' ');
  // the staff with every note coloured by how well it goes
  const W=$('map').clientWidth;
  if(W){
    const S=W<560?7:8, x1=2*S, x0=x1+5*S, rs=span(28,Math.max(39,...ks.filter(k=>k[0]=='R').map(k=>+k.slice(1,3)))), ls=span(Math.min(17,...ks.filter(k=>k[0]=='L').map(k=>+k.slice(1,3))),28), dx=(W-x0-4)/Math.max(rs.length,ls.length);
    const spot=(h,d,i)=>{const k=h+d, v=n[k], b=btm(h,S,true), y=b-(d-staffOf(h).bottom)*S/2, x=x0+(i+.5)*dx, st=d-staffOf(h).bottom, lv=level(v), w=1.18*S;
      let led='';for(const l of [-4,-2,10,12].filter(l=>l<0?st<=l:st>=l))led+=rule(x-.95*S,b-l*S/2,x+.95*S,b-l*S/2,1.5);
      return `<g data-k="${k}" class="k-${lv}" role="button" tabindex="0" aria-pressed="${report.k==k}" aria-label="${noteName(k)}, ${side(h)}‑nøglen, ${v?pct(v[1],v[0])+' procent af '+v[0]:'ikke spillet'}"><title>${noteName(k)}: ${v?pct(v[1],v[0])+' %':'ikke spillet endnu'}</title><rect x="${x-dx/2+1}" y="${b-5.6*S}" width="${dx-2}" height="${9.2*S}" rx="5"/><g style="color:var(--ink)">${led}</g>${glyph(lv=='new'?G.half:G.black,x-w/2,y,S)}<text x="${x}" y="${b+(st<-2?4:3)*S}" fill="var(--ink)">${nameD(d)}</text></g>`};
    $('map').innerHTML=`<svg height="${23.4*S}" role="group" aria-label="Dine noder på nodelinjerne">${staves(['R','L'],S,x1,W-2,0)}${rs.map((d,i)=>spot('R',d,i)).join('')}${ls.map((d,i)=>spot('L',d,i)).join('')}</svg>`;
  }
  // a sharp or flat is shown at the place of its note on the staff
  if(report.k&&report.k.length>3){const g=$('map').querySelector(`[data-k="${report.k.slice(0,3)}"]`);if(g){g.classList.replace(g.classList[0],'k-'+level(n[report.k]));g.setAttribute('aria-pressed','true');g.querySelector('text').textContent=noteName(report.k).slice(0,2)}}
  const v=report.k&&n[report.k];
  $('one').innerHTML=!report.k?'':v?`<b>${noteName(report.k)}, ${side(report.k[0])}‑nøglen:</b> ${v[1]} af ${v[0]} rigtige i første forsøg (${share(report.k)} %)${v[3]?`, fundet på ${(v[2]/v[3]/1000).toFixed(1).replace('.',',')} sekunder i gennemsnit`:''}. ${{good:'Den kan du.',mid:'Du er på vej.',bad:'Giv den lidt ekstra tid.',new:'For få forsøg til at sige noget endnu.'}[level(v)]}`:`<b>${noteName(report.k)}, ${side(report.k[0])}‑nøglen:</b> ikke spillet i denne periode.`;
  // the full list, weakest first, with rarely played notes last
  const row=k=>{const v=n[k];return `<li class="k-${level(v)}" data-k="${k}" role="button" tabindex="0"><b>${noteName(k)}</b><span class="track"><u style="width:${share(k)}%"></u></span><span>${share(k)} %</span><small>${v[1]} af ${v[0]}${v[3]?`, ${(v[2]/v[3]/1000).toFixed(1).replace('.',',')} s`:''}</small></li>`};
  const list=h=>{const x=ks.filter(k=>k[0]==h).sort((a,b)=>many(b)-many(a)||share(a)-share(b));return x.length?`<ul>${x.map(row).join('')}</ul>`:'<p>Ingen noder her endnu.</p>'};
  whereShut();$('nlist').innerHTML=`<div><h3>G‑nøgle${rp==null?'':`, ${rp} %`}</h3>${list('R')}</div><div><h3>F‑nøgle${lp==null?'':`, ${lp} %`}</h3>${list('L')}</div>`;
}
// A line graph: one point for each day or week with practice, and the numbers for the point under the mouse
const GRAPHS=[];
function plots(){
  for(const el of document.querySelectorAll('.plot')){
    const g=GRAPHS[el.dataset.g], W=el.clientWidth;if(!W||!g)continue;
    const H=180, L=38, R=16, T=24, B=26, n=g.vs.length, hit=g.vs.map((v,i)=>i).filter(i=>g.vs[i]!=null), most=Math.max(0,...hit.map(i=>g.vs[i]));
    let top=g.max;if(!top){const p=10**Math.floor(Math.log10(most||1));top=[1,2,4,6,10].find(k=>k*p>=most)*p||1}
    const x=i=>L+12+(W-L-R-24)*i/(n-1), y=v=>T+(H-T-B)*(1-v/top), last=hit[hit.length-1], pts=hit.map(i=>x(i)+' '+y(g.vs[i]));
    const marks=n>7?[0,Math.round((n-1)/2),n-1]:[0,3,6];
    el.innerHTML=`<svg width="${W}" height="${H}" role="img" aria-label="${g.title}: ${hit.map(i=>g.at[i]+' '+g.full(g.vs[i])).join(', ')}">${[0,top/2,top].map(v=>`<path class="grid" d="M${L} ${y(v)}H${W-R}"/><text x="${L-6}" y="${y(v)+4}" text-anchor="end">${g.max?v+' %':Number.isInteger(v)?v:v.toFixed(1).replace('.',',')}</text>`).join('')}${marks.map((i,j)=>`<text x="${j==2?W-R:j?x(i):L}" y="${H-6}" text-anchor="${['start','middle','end'][j]}">${g.at[i]}</text>`).join('')}
      <path class="cross" d=""/>${pts.length>1?`<path class="area" d="M${x(hit[0])} ${y(0)}L${pts.join('L')}L${x(last)} ${y(0)}Z"/><path class="curve" d="M${pts.join('L')}"/>`:''}${hit.map(i=>`<circle cx="${x(i)}" cy="${y(g.vs[i])}" r="4.5"/>`).join('')}${hit.length?`<text class="now" x="${Math.min(x(last),W-24)}" y="${y(g.vs[last])-11}" text-anchor="middle">${g.txt(g.vs[last])}</text>`:''}</svg><div class="tipbox" hidden></div>`;
    const tip=el.lastChild, cross=el.querySelector('.cross'), off=()=>{tip.hidden=true;cross.setAttribute('d','');el.classList.remove('read')};
    const over=e=>{if(!hit.length)return;const px=e.clientX-el.getBoundingClientRect().left, i=hit.reduce((a,b)=>Math.abs(x(b)-px)<Math.abs(x(a)-px)?b:a);
      cross.setAttribute('d',`M${x(i)} ${T-8}V${y(0)}`);tip.innerHTML=`<b>${g.full(g.vs[i])}</b>, ${g.daily?'':'ugen fra '}${g.at[i]}`;tip.hidden=false;el.classList.add('read');
      tip.style.left=Math.max(0,Math.min(x(i)-tip.offsetWidth/2,W-tip.offsetWidth))+'px';tip.style.top=Math.max(-10,y(g.vs[i])-tip.offsetHeight-12)+'px'};
    el.onpointermove=over;el.onpointerdown=over;el.onpointerleave=off;
  }
}
addEventListener('resize',()=>{if(mode=='stats')plots()});
const turn=n=>{month=month||new Date();month=new Date(month.getFullYear(),month.getMonth()+n,1);report()};
$('mprev').addEventListener('click',()=>turn(-1));$('mnext').addEventListener('click',()=>turn(1));
for(const i of ['period','plv','phand'])$(i).addEventListener('change',report);
const toLine=()=>{$('src-sight').checked=$('v-line').checked=true;report()};
$('stages').addEventListener('click',e=>{const b=e.target.closest('[data-lv]');if(!b)return;$('src-sight').checked=true;$('v-now').checked=true;report.to=b.dataset.lv;report()});
for(const i of ['amore','gmore','tip'])$(i).addEventListener('toggle',()=>{$(i).querySelector('span').textContent=$(i).open?'Vis mindre':'Læs mere'});
$('nav').addEventListener('change',()=>{report();document.querySelector('main').scrollTop=0});
/* Where a note is on the piano: a small window over the page, for the note under the mouse, in focus or tapped. A press plays it. */
const keyOf=k=>midiD(+k.slice(1,3))+({s:1,f:-1}[k[3]]||0);
function strip(m){
  const w=10, H=62;let x=0, a='', b='', at=0;
  for(let i=21;i<=108;i++){
    const on=i==m?'var(--data)':'';
    if(SEMI.includes(i%12)){a+=`<rect x="${x+.5}" y="1" width="${w-1}" height="${H}" rx="1.5" fill="${on||'#fff'}" stroke="#8d8487" stroke-width=".7"/>`;if(i==60)a+=`<circle cx="${x+w/2}" cy="${H-7}" r="2.6" fill="${i==m?'#fff':'var(--red)'}"/>`;if(on)at=x+w/2;x+=w}
    else{b+=`<rect x="${x-3}" y="1" width="6" height="${H*.62}" rx="1" fill="${on||'#221d1f'}"/>`;if(on)at=x}
  }
  return `<svg viewBox="0 0 ${x} ${H+13}" aria-hidden="true">${a}${b}<path d="M${at} ${H+4}l5 8h-10z" fill="var(--data)"/></svg>`;
}
let whereAt=null;
function whereShut(){if(whereAt)whereAt.classList.remove('shown-at');whereAt=null;$('where').hidden=true}
function whereShow(g){
  if(whereAt==g&&!$('where').hidden)return;whereShut();whereAt=g;g.classList.add('shown-at');
  const k=g.dataset.k, box=$('where');box.innerHTML=`<small>Midter-C</small><b>${noteName(k)}</b>${strip(keyOf(k))}`;box.hidden=false;wherePut();
}
function wherePut(){
  const g=whereAt, box=$('where'), p=g.getBoundingClientRect(), W=box.offsetWidth, H=box.offsetHeight, row=g.tagName=='LI', right=p.right+14+W<=innerWidth-8, left=p.left-14-W>=8;
  let x=p.left+p.width/2-W/2, y=p.top-H-10;
  if(row&&(right||left)){x=right?p.right+14:p.left-14-W;y=p.top+p.height/2-H/2}else if(y<8)y=p.bottom+10;
  box.style.left=Math.max(12,Math.min(x,innerWidth-W-12))+'px';box.style.top=Math.max(8,Math.min(y,innerHeight-H-8))+'px';
}
for(const i of ['nlist','map','sides']){
  const of=e=>e.target.closest('[data-k]');
  $(i).addEventListener('pointerover',e=>{if(e.pointerType=='mouse'){const g=of(e);if(g)whereShow(g);else whereShut()}});
  $(i).addEventListener('pointerleave',e=>{if(e.pointerType=='mouse')whereShut()});
  $(i).addEventListener('focusin',e=>{const g=of(e);if(g&&g.matches(':focus-visible'))whereShow(g)});
  $(i).addEventListener('focusout',whereShut);
}
$('nlist').addEventListener('click',e=>{const g=e.target.closest('[data-k]');if(g){whereShow(g);tone(keyOf(g.dataset.k))}});
$('nlist').addEventListener('keydown',e=>{const g=e.target.closest('[data-k]');if(g&&(e.key=='Enter'||e.key==' ')){e.preventDefault();whereShow(g);tone(keyOf(g.dataset.k))}});
addEventListener('pointerdown',e=>{if(whereAt&&!whereAt.contains(e.target))whereShut()});addEventListener('keydown',e=>{if(e.key=='Escape')whereShut()});addEventListener('resize',whereShut);
document.querySelector('main').addEventListener('scroll',()=>{if(whereAt&&whereAt==document.activeElement&&whereAt.matches(':focus-visible'))wherePut();else whereShut()},{passive:true}); // Tab scrolls the page itself
const choose=k=>{report.k=report.k==k?null:k;report();const g=$('map').querySelector(`[data-k="${k}"]`);if(g){g.focus({preventScroll:true});if(byFinger&&report.k)whereShow(g)}};
let byFinger=false;addEventListener('pointerdown',e=>{byFinger=e.pointerType!='mouse'},true);
$('map').addEventListener('click',e=>{const g=e.target.closest('[data-k]');if(g)choose(g.dataset.k)});
// a note in the lists is shown on the staff in Overview
$('sides').addEventListener('click',e=>{const g=e.target.closest('[data-k]');if(g){$('v-now').checked=true;report.k=null;choose(g.dataset.k);$('one').scrollIntoView({block:'nearest'})}});
$('map').addEventListener('keydown',e=>{const g=e.target.closest('[data-k]');if(g&&(e.key=='Enter'||e.key==' ')){e.preventDefault();choose(g.dataset.k)}});
// Carrying practice from the downloaded file to the account page: a file out there, a file in here.
$('out').hidden=!!self.claude; // inside Claude the account keeps it
$('out').addEventListener('click',()=>{
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({noteTrainer:1,days:delta,pieces:allPieces(),rounds:allRounds(),level:store.read(LVL)})],{type:'application/json'}));
  a.download=`nodetraener-oevelse-${dayKey()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
});
$('in').addEventListener('change',async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  let days, more={};try{more=JSON.parse(await f.text())||{};days=more.days}catch{}
  if(!days||typeof days!='object')return status('Den fil er ikke en øvefil fra nodetræneren.');
  if(account=='wait'||(home&&!confirmed))return status('Der oprettes stadig forbindelse til din konto. Prøv igen om lidt.');
  let n=0;
  for(const id in days){
    const r=clean(days[id]);if(!r||!/^\d{4}-\d\d-\d\d~\w+$/.test(id)||id.split('~')[1]==dev)continue;
    const big=x=>x?mins(x)+tally([x])[0]:0; // the same day again replaces the older copy, so nothing counts twice
    if(big(r)<=big(home?base[id]:delta[id]))continue;
    if(home){try{await home.doc(id).set(r);base[id]=r;n++}catch{return status('Det kunne ikke gemmes på din konto lige nu. Prøv filen igen senere.')}}
    else{delta[id]=r;n++}
  }
  const had=allPieces(), times=new Set(had.map(p=>p.t)), extra=(Array.isArray(more.pieces)?more.pieces:[]).map(cleanPiece).filter(p=>p&&!times.has(p.t));
  {const was=allRounds(), at=new Set(was.map(p=>p.t)), add=(Array.isArray(more.rounds)?more.rounds:[]).map(cleanRound).filter(p=>p&&!at.has(p.t));if(add.length)store.write(ROUNDS,[...was,...add].sort((a,b)=>a.t-b.t))}
  if(extra.length)keepPieces([...had,...extra].sort((a,b)=>a.t-b.t));
  {const l=more.level;if(l&&!store.read(LVL)&&['never','little','often'].includes(l.answer))store.write(LVL,{answer:l.answer,from:num(l.from),...(l.done?{done:1}:l.failed?{failed:1}:{})})}
  keep();report();status(n?`Tilføjede ${n} ${n==1?'dag':'dage'} med øvelse.`:extra.length?`Stykker tilføjet: ${extra.length}.`:'Alt i den fil var her allerede.');
});
const LV=(()=>{
/* Reads what makes a piece hard, straight from its notes.
   notes: [{h:'R'|'L', d:step on the staff (28 = middle C), alt:-1|0|1, t:start in beats*2 (eighths), u:length in eighths}] without rests. */
function features(notes,eighths){
  const beats=eighths/2, hs=['R','L'].map(h=>notes.filter(n=>n.h==h).sort((a,b)=>a.t-b.t||a.d-b.d));
  let moves=0, skip=0, leap=0;
  for(const x of hs){let p=null;for(const n of x){if(p&&p.t!=n.t){const s=Math.abs(n.d-p.d);moves++;if(s==2)skip++;if(s>2)leap+=Math.min(2,(s-1)/2)}if(!p||p.t!=n.t)p=n}}
  const at={};for(const n of notes)(at[n.t]=at[n.t]||[]).push(n);
  const on=Object.values(at), chord=on.reduce((a,g)=>a+['R','L'].reduce((s,h)=>s+Math.max(0,g.filter(n=>n.h==h).length-1),0),0), both=on.filter(g=>g.some(n=>n.h=='R')&&g.some(n=>n.h=='L')).length;
  const N=notes.length||1;
  return {
    density:N/beats,                                    // notes per beat
    skip:skip/(moves||1), leap:leap/(moves||1),         // skips to the next line or space, and larger leaps
    keys:new Set(notes.map(n=>n.h+n.d)).size/10,        // how many different notes there are to know
    black:notes.filter(n=>n.alt).length/N,              // sharps and flats
    odd:notes.filter(n=>n.u%2).length/N,                // eighths and dotted notes
    chord:chord/N, both:both/(on.length||1)             // several keys in one hand, and both hands at once
  };
}
/* Level for Sight reading. 3.0 = 90% of the notes right first time on stage 3, right hand, 60 BPM.
   The state is a list of weights over possible levels; save it or rebuild it from the saved pieces. */
const L9=Math.log(9), GRID=[...Array(121)].map((_,i)=>i/10-2); // -2 to 10
/* Reads how hard a piece is from its notes. Fitted so that the average random piece on stage 1 to 6, right hand, lands near 1 to 6.
   FIRST GUESS: change the numbers here, and only here, when real playing shows something else. */
const HARD={base:.87,density:.3,skip:2.22,leap:2.71,keys:.58,black:4.71,odd:2.5,chord:5.2,both:.6}, LEFT=.27, DOUBLE=1.5; // DOUBLE = levels for twice the tempo
function difficulty(notes,eighths,bpm){const f=features(notes,eighths);let d=HARD.base+DOUBLE*Math.log2(bpm/60);for(const k in f)d+=HARD[k]*f[k];if(notes.every(n=>n.h=='L'))d+=LEFT;return d}
const bell=(x,sd)=>Math.exp(-x*x/2/sd/sd), sig=x=>1/(1+Math.exp(-x));
const norm=w=>{const s=w.reduce((a,b)=>a+b,0);return w.map(x=>x/s)};
// The answer to "Have you read music before?" is only a hint, so the spread is wide.
const FIRST={never:1,little:2,often:3.5}, HINT={never:.9,little:2.2,often:3.6};
const begin=answer=>norm(GRID.map(g=>bell(g-HINT[answer],1.6)));
// right = notes right first time, n = all notes. The player may have moved a little since the last piece (.12).
function after(w,d,right,n){
  const wide=GRID.map((_,i)=>[-3,-2,-1,0,1,2,3].reduce((a,k)=>a+(w[i+k]||0)*bell(k/10,.12),0));
  const like=g=>[[-.5,.25],[0,.5],[.5,.25]].reduce((a,[e,q])=>{const p=Math.min(.995,Math.max(.005,sig(L9+g+e-d)));return a+q*Math.exp(right*Math.log(p)+(n-right)*Math.log(1-p)+n*.3)},0);
  return norm(wide.map((x,i)=>x*like(GRID[i])));
}
function level(w){const m=w.reduce((a,x,i)=>a+x*GRID[i],0);return {value:m,unsure:Math.sqrt(w.reduce((a,x,i)=>a+x*(GRID[i]-m)**2,0))}}
/* The four short starting pieces, right hand, 4 bars. Aim for this difficulty: make about 30 pieces over the stages at 50 to 100 BPM,
   read each one, and take the closest. up = every piece so far was 90% right or more: then a whole level up. */
const aimStart=(w,answer,last,up)=>Math.min(6.6,last==null?FIRST[answer]:up?Math.max(level(w).value+.35,last+1):level(w).value+.35);
const aimNext=w=>level(w).value+.35; // ordinary practice: about 86% right is expected
const expected=(w,d)=>sig(L9+level(w).value-d);

return {features,difficulty,begin,after,level,aimStart,aimNext,expected};
})();
/* ---------- Pieces and level ----------
   Each piece played with the beat in Sight reading is kept with its details, in this browser:
   t time, s stage, h hands (R L T B), b BPM, n bars, k kind (random, tap or the tune), y key, c checking, z difficulty, f first try, w whole (1), part (2) or stopped (0),
   a notes, r right first time, x wrong keys, e each note: hand and place, start and length in eighths, ms early or late (empty = missed), ! = a wrong key first,
   v each wrong key: MIDI number, which note it was meant for, beat.
   Only the newest keep e and v, so the storage lasts. */
const PIECES='nodetraener-pieces', LVL='nodetraener-level', DETAILS=1500, KEPT=8000;
const allPieces=()=>{const x=store.read(PIECES);return Array.isArray(x)?x.map(cleanPiece).filter(Boolean):[]};
function cleanPiece(p){
  if(!p||typeof p!='object'||!num(p.t)||!/^[1-6]$/.test(p.s)||!/^[RLTB]$/.test(p.h)||!num(p.b)||!num(p.a))return null;
  const o={t:p.t,s:p.s,h:p.h,b:p.b,n:num(p.n),k:/^\w{1,20}$/.test(p.k)?p.k:'random',y:/^\w{0,8}$/.test(p.y)?p.y:'',c:/^\w{1,8}$/.test(p.c)?p.c:'medium',z:typeof p.z=='number'&&isFinite(p.z)?p.z:null,f:p.f?1:0,w:[0,1,2].includes(p.w)?p.w:0,a:p.a,r:Math.min(p.a,num(p.r)),x:num(p.x)};
  for(const i of ['e','v'])if(typeof p[i]=='string'&&/^[\w.! -]*$/.test(p[i]))o[i]=p[i];
  return o;
}
function keepPieces(list){
  list=list.slice(-KEPT);const slim=n=>{for(const p of list.slice(0,-n)){delete p.e;delete p.v}};slim(DETAILS);
  for(const n of [0,500,100]){if(n)slim(n);try{localStorage.setItem(PIECES,JSON.stringify(list));return true}catch{}}
  return false;
}
// The notes as the difficulty reader wants them
const plain=ns=>ns.filter(n=>!n.rest).map(n=>({h:n.h,d:n.d,alt:n.alt||0,t:n.bar*P.len+n.at,u:n.u}));
const hardness=bpm=>LV.difficulty(plain(P.notes),P.len*P.bars,bpm);
function savePiece(k,whole){
  if(k.kind!='play'||!k.used)return null;
  const first=!P.known&&!P.tries, ns=whole?P.seg:P.seg.filter(n=>n.st), ms=n=>Math.round((n.on-n.t)*60000/k.bpm);P.tries=(P.tries||0)+1;
  if(!ns.length)return null;
  const good=n=>n.st=='hit'&&!n.slip&&Math.abs(ms(n))<=RULES.medium.win*1000; // one fixed limit, whatever Checking is set to
  const rec={t:Date.now(),s:$('lv').value,h:P.turns?'T':P.hands.length>1?'B':P.hands[0],b:k.bpm,n:P.bars,k:P.tap?'tap':P.title?$('tune').value:'random',y:Object.keys(KEYS).find(x=>KEYS[x]==P.key)||'',c:$('strict').value,z:P.tap?null:Math.round(hardness(k.bpm)*100)/100,
    f:first?1:0,w:!whole?0:P.seg.length<P.real.length?2:1,a:ns.length,r:ns.filter(good).length,x:k.wrong,
    e:ns.map(n=>[n.h+n.d+(n.alt>0?'s':n.alt<0?'f':''),n.bar*P.len+n.at,n.u,n.st=='hit'?ms(n):''].join('.')+(n.slip?'!':'')).join(' '),
    v:P.wrongs.map(w=>[w.m,w.aim?ns.indexOf(w.aim):-1,Math.round(w.b*10)].join('.')).join(' ')};
  keepPieces([...allPieces(),rec]);return rec;
}
// Only the first try at a whole random piece says how well you read.
const counts=p=>p.k=='random'&&p.f&&p.w==1&&p.z!=null;
function rating(){
  const s=store.read(LVL)||{}, from=num(s.from), answer=['never','little','often'].includes(s.answer)?s.answer:'little', ps=allPieces().filter(p=>counts(p)&&p.t>=from);
  let w=LV.begin(answer);const line=ps.map(p=>{const e=LV.expected(w,p.z);w=LV.after(w,p.z,p.r,p.a);return {t:p.t,v:LV.level(w).value,e,p}});
  const v=Math.round(LV.level(w).value*10)/10;
  return {w,line,n:ps.length,value:v,safe:Math.max(0,Math.min(6,Math.floor(v))),done:!!s.done,failed:!!s.failed&&!s.done,show:!!s.done||ps.length>=10};
}
// Makes pieces over some stages and tempos, reads each one, and takes the one closest to the difficulty wanted.
let dealt=null;
const lively=()=>{const lead=P.notes.filter(n=>n.h==P.hands[0]);return !P.made||lead.reduce((a,n)=>a+(n.rest?n.u:0),0)<=P.len*P.bars*.25};
function deal(aim,lvs=[1,2,3,4,5,6],bpms=[50,60,70,80,90,100]){
  let best=null;
  for(let i=0;i<36;i++){
    const lv=lvs[i%lvs.length], bpm=pick(bpms);$('lv').value=lv;compose();if(!lively()&&best)continue;
    const x=Math.abs(hardness(bpm)-aim);if(!best||x<best.x)best={x,lv,bpm,P};
  }
  $('lv').value=best.lv;$('bpm').value=best.bpm;dealt=best.P;P=null;labels();show('sight');
}
/* Each round of Note stream: t time, s notes a minute (the slowest it was set to), c hands (R L B), g range, j largest jump (0 random), k kind (one, chord, inv),
   n notes, r right first time, u seconds from the first to the last. */
const ROUNDS='nodetraener-rounds';
const cleanRound=p=>p&&typeof p=='object'&&num(p.t)&&num(p.s)&&num(p.n)&&/^[RLB]$/.test(p.c)?{t:p.t,s:p.s,c:p.c,g:/^\w{1,8}$/.test(p.g)?p.g:'all',j:num(p.j),k:/^\w{1,8}$/.test(p.k)?p.k:'one',n:p.n,r:Math.min(p.n,num(p.r)),u:num(p.u)}:null;
const allRounds=()=>{const x=store.read(ROUNDS);return Array.isArray(x)?x.map(cleanRound).filter(Boolean):[]};
function saveRound(k){
  const n=k.hit+k.missed.length;if(!n||!(k.slow<99))return;
  store.write(ROUNDS,[...allRounds(),{t:Date.now(),s:k.slow,c:k.hands.length>1?'B':k.hands[0],g:k.range,j:k.leap,k:k.kind,n,r:k.clean,u:Math.round(k.last-k.begun)}].slice(-5000));
}
/* ---------- A fair start: one question and four short pieces ----------
   It runs as a guide, so the player's own settings come back afterwards. */
const STARTS=4;
function findAsk(){railShow(false);$('finder').showModal()}
function findStart(answer){
  $('finder').close();if(guide)guideEnd('menu');
  guide={keep:{},clef:radio('clef'),timer:setInterval(guiding,1000),find:{answer,w:LV.begin(answer),last:null,up:true,n:0,ok:false,t0:Date.now()}};
  const set={tune:'random',hands:'R',bars:'4',meter:'4',scale:'auto',pace:'beat',strict:'medium',again:false,ahead:false,fingall:false,lv:'1',bpm:'60',...($('metro').value=='0'?{metro:'1'}:{})};
  for(const k in set){guide.keep[k]=valueOf(k);put(k,set[k])}
  document.body.classList.add('finding');$('guide').hidden=false;findDeal();
}
function findDeal(easy){
  const f=guide.find;f.over=false;if(easy!=null)f.easy=easy;
  if(f.easy||f.answer=='never'&&!f.n)deal(1,[1],[60]);else deal(LV.aimStart(f.w,f.answer,f.last,f.up));
  guiding();
}
function findSay(text,label,f){const box=$('next');guide.find.over=true;box.firstElementChild.textContent=text;box.lastElementChild.textContent=label;nextStep=f;box.hidden=false;guiding();toResult()}
function findStep(rec){
  const f=guide.find;
  if(!rec)return findSay('Der blev ikke hørt nogen tangenter. Se efter, om dit klaver er forbundet, eller tryk på tangenterne på skærmen.','Prøv igen',()=>findDeal());
  if(!rec.w)return findSay('Du stoppede, så det stykke tæller ikke. Her er et nyt, når du er klar.','Nyt stykke',()=>findDeal());
  f.w=LV.after(f.w,rec.z,rec.r,rec.a);f.up=f.up&&rec.r>=rec.a*.9;f.last=rec.z;f.n++;f.ok=f.ok||rec.r>=rec.a/2;
  if(!f.ok&&rec.s=='1')return findSay('Det er svært at spille i takt, før du kender noderne godt. Så vi begynder med noderne.','Videre',()=>findEnd(true));
  if(f.n>=STARTS)return findSay('Det var det sidste stykke.','Se dit niveau',()=>findEnd());
  findSay(f.ok?'Godt. Det næste stykke retter sig efter, hvordan det her gik.':'Det var svært. Her er et lettere.','Næste stykke',()=>findDeal(!f.ok));
}
function findEnd(failed){
  const f=guide.find;store.write(LVL,failed?{answer:f.answer,from:Date.now(),failed:1}:{answer:f.answer,from:f.t0,done:Date.now()});
  $('src-all').checked=$('v-me').checked=true;guideEnd('stats');
}
// During the start each piece is played once. Gives true when the button was used for something else than playing.
function findGate(k){const f=guide&&guide.find;if(!f||run)return false;if(k=='listen')return true;if(f.over){const go=nextStep;$('next').hidden=true;go();return true}if(P.tries||P.known){findDeal();return true}return false}
$('finder').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.answer)findStart(b.dataset.answer);else $('finder').close()});
$('finder').addEventListener('keydown',e=>e.stopPropagation());
const MK=(()=>{
/* Step 2: what kind of mistake, and what trips the player. Plain functions, no page needed. */
const PITCH=[0,2,4,5,7,9,11], white=d=>12*Math.floor(d/7)+PITCH[((d%7)+7)%7]+12; // 28 = middle C = MIDI 60, as midiD in the page
// n = the note it was meant for, m = the MIDI key pressed. "may" words belong in the text until it has happened several times.
function kind(n,m){
  const want=white(n.d)+(n.alt||0);if(m==want)return 'time'; // right key, wrong moment
  const black=[1,3,6,8,10].includes(m%12);
  if(m==white(n.d)||black&&Math.abs(m-white(n.d))==1)return 'sign'; // the same place on the staff, sharp or flat forgotten or added
  const other=n.d+(n.h=='L'?12:-12);if(Math.abs(m-white(other))<=(n.alt?1:0))return 'clef'; // read as if it were in the other clef
  if((m-want)%12==0)return 'octave';
  let d=0;for(let k=0;k<75;k++)if(Math.abs(white(k)-m)<=Math.abs(white(d)-m))d=k;
  const off=Math.abs(d-n.d);return off==1?'next':off==2?'skip':'other'; // next door, or one line or space too far
}
// Misses in a row are one dropout. marks = 'hit' or 'miss' in playing order; gives [start,length] for three or more.
function dropouts(marks){const o=[];let a=-1;[...marks,'hit'].forEach((x,i)=>{if(x=='miss'){if(a<0)a=i}else{if(a>=0&&i-a>=3)o.push([a,i-a]);a=-1}});return o}
// What is special about each note. Same notes as features().
function traits(notes){
  const at={};for(const n of notes)(at[n.t]=at[n.t]||[]).push(n);const last={};
  return notes.slice().sort((a,b)=>a.t-b.t).map(n=>{const g=at[n.t], p=last[n.h], s=p&&p.t!=n.t?Math.abs(n.d-p.d):0;if(!p||p.t!=n.t)last[n.h]=n;
    return {n,x:{skip:+(s==2),leap:+(s>2),black:+!!n.alt,short:+(n.u==1),chord:+(g.filter(y=>y.h==n.h).length>1),both:+g.some(y=>y.h!=n.h),left:+(n.h=='L')}}});
}
const TRAITS=['skip','leap','black','short','chord','both','left'];
/* rows = [{x:traits, ok:0|1, e:the chance expected from the player's level and the piece}], newest 10 pieces.
   A small logistic model, so that two things that come together (left hand and both hands) do not both take the blame.
   Gives, worst first: {trait, n, rate, rest, lost}. rate and rest are the plain shares to show; lost = notes it costs. */
function trips(rows){
  const w=Object.fromEntries(TRAITS.map(k=>[k,0])), N=rows.length;let b=0;if(!N)return [];
  const base=rows.map(r=>{const e=Math.min(.98,Math.max(.05,r.e));return Math.log(e/(1-e))});
  for(let i=0;i<300;i++){const g=Object.fromEntries(TRAITS.map(k=>[k,-w[k]*4]));let gb=0;
    rows.forEach((r,j)=>{let z=base[j]+b;for(const k of TRAITS)z+=w[k]*r.x[k];const d=r.ok-1/(1+Math.exp(-z));gb+=d;for(const k of TRAITS)g[k]+=d*r.x[k]});
    b+=gb/N*4;for(const k of TRAITS)w[k]+=g[k]/N*4}
  return TRAITS.map(k=>{const a=rows.filter(r=>r.x[k]), c=rows.filter(r=>!r.x[k]), sh=q=>q.length?q.reduce((s,r)=>s+r.ok,0)/q.length:null;
    return {trait:k,n:a.length,rate:sh(a),rest:sh(c),w:w[k],lost:a.length*Math.max(0,(sh(c)||0)-(sh(a)||0))}})
    .filter(t=>t.n>=20&&t.rest!=null&&t.w<-.45&&t.rest-t.rate>=.1&&(t.rest-t.rate)>2.3*Math.sqrt(t.rate*(1-t.rate)/t.n+t.rest*(1-t.rest)/(N-t.n)+1e-6)).sort((p,q)=>q.lost-p.lost);
}
// Safe: met at least 20 times, 90% right, and not behind the rest.
const safe=rows=>TRAITS.filter(k=>{const a=rows.filter(r=>r.x[k]);return a.length>=20&&a.reduce((s,r)=>s+r.ok,0)/a.length>=.9});

return {kind,dropouts,traits,trips,safe};
})();
/* ---------- What trips you, and what is safe ----------
   Read from the newest 10 pieces that count towards the level. Each note is weighed against what the level leads you to expect. */
const TRIPPED={
  skip:['Spring over én node','to trin op eller ned'],leap:['Større spring','tre trin eller mere'],black:['Kryds og b\'er','de sorte tangenter'],
  short:['Ottendedelsnoder','to for hvert slag'],chord:['Akkorder','mere end én node i samme hånd'],both:['Hænderne sammen','en node i begge hænder på én gang'],left:['Venstre hånd','det nederste system']};
const MIXED={
  sign:n=>`Ved ${n} forkerte tangenter var pladsen rigtig, men krydset eller b'et manglede eller var for meget. Kig måske på tegnene ved nøglen, før du går i gang.`,
  clef:n=>`Ved ${n} forkerte tangenter havde tonen været rigtig i den anden nøgle. Måske bytter du om på de to nøgler.`,
  octave:n=>`Ved ${n} forkerte tangenter var navnet rigtigt, men det var den forkerte oktav.`,
  next:n=>`Ved ${n} forkerte tangenter ramte du naboen til den rigtige. Måske var du én plads forkert på linjerne eller på tangenterne.`,
  skip:n=>`Ved ${n} forkerte tangenter var du én linje eller ét mellemrum forkert. Måske talte du fra den forkerte linje.`};
const unpack=p=>(p.e||'').split(' ').map(s=>{const m=/^([RL])(\d\d)([sf]?)\.([\d.]+?)\.(\d+)\.(-?\d*)(!?)$/.exec(s);return m&&{h:m[1],d:+m[2],alt:m[3]=='s'?1:m[3]=='f'?-1:0,t:+m[4],u:+m[5],ms:m[6]===''?null:+m[6],slip:!!m[7]}});
function rowsOf(line){
  return line.flatMap(q=>{const ns=unpack(q.p).filter(Boolean);return MK.traits(ns).map(({n,x})=>({x,n,p:q.p,ms:n.ms,ok:+(n.ms!=null&&!n.slip&&Math.abs(n.ms)<=RULES.medium.win*1000),e:q.e}))});
}
const middle=a=>{a=a.slice().sort((x,y)=>x-y);return a[Math.floor(a.length/2)]};
function findings(line=rating().line){
  const rows=rowsOf(line.slice(-10)), worst=MK.trips(rows).slice(0,3), safe=MK.safe(rows).filter(k=>!worst.some(t=>t.trait==k)), then=line.length>=15?MK.trips(rowsOf(line.slice(-20,-10))).map(t=>t.trait):[];
  const kinds={};for(const {p} of line.slice(-10)){const ns=unpack(p);for(const s of (p.v||'').split(' ')){const [m,i]=s.split('.').map(Number), n=ns[i];if(n){const k=MK.kind(n,m);kinds[k]=(kinds[k]||0)+1}}}
  const mix=Object.keys(MIXED).filter(k=>kinds[k]>=5).sort((a,b)=>kinds[b]-kinds[a])[0];
  let late=null;for(const k in TRIPPED){const t=x=>rows.filter(r=>r.ms!=null&&!!r.x[k]==x).map(r=>r.ms), a=t(true), b=t(false);if(a.length<20||b.length<20)continue;const by=middle(a)-middle(b);if(Math.abs(by)>=60&&(!late||Math.abs(by)>Math.abs(late.by)))late={k,by}}
  return {rows,worst,safe,won:safe.filter(k=>then.includes(k)),mix:mix&&MIXED[mix](kinds[mix]),late};
}
function tripView(r){
  if(!r.n)return '';
  const f=findings(r.line), ten=x=>Math.round(x*10), name=k=>TRIPPED[k][0];
  return `<h3>Det driller dig</h3>${f.worst.length?`<ul class="trips">${f.worst.map(t=>`<li><div><b>${name(t.trait)}</b> <small>${TRIPPED[t.trait][1]}</small><br>${ten(t.rate)} af 10 rigtige, resten ${ten(t.rest)} af 10</div><button type="button" class="hear" data-trip="${t.trait}">Øv</button></li>`).join('')}</ul>`:`<p>Der er ikke noget, der skiller sig ud endnu.</p>`}
    ${f.mix?`<p>${f.mix}</p>`:''}${f.late?`<p>${f.late.by>0?`Dem spiller du cirka ${(f.late.by/1000).toFixed(2).replace('.',',')} sekunder senere end de andre noder: ${name(f.late.k)}.`:`Dem spiller du cirka ${(-f.late.by/1000).toFixed(2).replace('.',',')} sekunder tidligere end de andre noder: ${name(f.late.k)}.`}</p>`:''}
    ${f.safe.length?`<h3>Det er du sikker i</h3><p>${f.safe.map(name).join(', ')}</p>`:''}${f.won.map(k=>`<p class="won">Før drillede det dig, og nu er du sikker: ${name(k)}.</p>`).join('')}`;
}
// The exercise for each of them
function tripGo(k){
  const r=rating(), sight=(o,down=0,lvs=[Math.max(1,Math.min(6,r.safe)),Math.min(6,r.safe+1)])=>{for(const [a,b] of Object.entries({tune:'random',pace:'beat',...o}))put(a,b);deal(LV.aimNext(r.w)-down,lvs,[40,50,60,70,80,90])};
  if(k=='skip'||k=='leap')toStream({fclef:'B',flen:'20',leap:k=='skip'?'2':'7'})();
  else if(k=='chord'){toStream({flen:'20'})();$('fkind').value='chord';labels();show('stream')}
  else if(k=='black'){const keys={};for(const x of findings(r.line).rows)if(x.x.black&&!x.ok)keys[x.p.y]=(keys[x.p.y]||0)+1;const y=Object.keys(keys).sort((a,b)=>keys[b]-keys[a])[0]||'G', root=y.replace('m','').replace('b','♭');$('sctype').value=y.endsWith('m')?'minor':'major';$('scroot').value=root;show('scales')}
  else if(k=='short'){put('tune','rhythm');$('lv').value=Math.max(3,Math.min(6,r.safe+1));$('bpm').value=Math.max(40,Math.min(60,+$('bpm').value));labels();show('sight');newPiece()}
  else if(k=='both')sight({hands:'B'},.3,[Math.max(1,r.safe-1),Math.max(1,r.safe)]);
  else sight({hands:'L'},.3);
  save();
}
$('me').addEventListener('click',e=>{const b=e.target.closest('[data-trip]');if(b)tripGo(b.dataset.trip)});
/* ---------- The next step: one answer, used by Progress and by the message after a piece ----------
   The level decides the stage. Each stage is read with the right hand first, then the left, taking turns and both, before the next one. */
const TYPICAL={R:[1.3,2.2,3.1,4.1,4.5,5.3],L:[1.6,2.6,3.3,4.2,4.7,6],T:[1.6,2.8,3.6,4.2,5,5.5],B:[2.5,3.8,4.1,5.2,5.7,7]}; // how hard a stage usually is at 60 BPM
const tens=(x,f=Math.round)=>Math.max(40,Math.min(120,f(x/10)*10)), paceFor=(v,lv,h)=>60*2**((v-TYPICAL[h][lv-1])/1.5);
const share9=a=>a.length&&a.reduce((s,p)=>s+p.r,0)/a.reduce((s,p)=>s+p.a,0)>=.9;
// The highest BPM where the newest pieces of that stage and hand, at that BPM or faster, are 90% right
function fastest(lv,h,ps=allPieces().filter(counts)){
  const own=ps.filter(p=>p.s==lv&&p.h==h);
  return [...new Set(own.map(p=>p.b))].sort((a,b)=>b-a).find(b=>share9(own.filter(p=>p.b>=b).slice(-3)))||0;
}
function nextPlan(r=rating()){
  const ps=allPieces().filter(counts), won=(lv,h)=>{const a=ps.filter(p=>p.s==lv&&p.h==h).slice(-3);return a.length>1&&share9(a)||(goals.top[['stage',h,lv].join('-')]||0)>=60}, v=LV.aimNext(r.w);
  let lv=Math.min(6,r.safe+1), h='R';
  if(r.safe){const o=['L','T','B'].find(h=>!won(r.safe,h));if(o){lv=r.safe;h=o}else if(r.safe>5)h='B'}
  return {lv,h,bpm:tens(paceFor(v,lv,h)),aim:v};
}
const handName=h=>({R:'højre hånd',L:'venstre hånd',T:'hænderne på skift',B:'begge hænder'})[h];
function goPlan(s){for(const [k,v] of [['tune','random'],['pace','beat'],['scale','auto'],['hands',s.h]])put(k,v);deal(s.aim,[s.lv],[s.bpm]);save()}
// After a new piece that went well: go on here, or the step that Progress shows
function planAfter(say){
  const s=nextPlan(), h=P.turns?'T':P.hands.length>1?'B':P.hands[0];
  if(s.lv==$('lv').value&&s.h==h&&Math.abs(s.bpm-$('bpm').value)<=10)return say('Godt læst! Tag et nyt stykke magen til.','Nyt stykke',()=>newPiece());
  say(`Godt læst! Dit næste skridt er ${stageName(s.lv)}, ${handName(s.h)}, ${s.bpm} BPM.`,'Gå dertil',()=>goPlan(s));
}
/* ---------- Progress: now, and the line ---------- */
const stageName=n=>$('lv').options[n-1].textContent;
function meView(){
  const r=rating(), old=!r.n&&all().some(x=>x.ms.sight), s=r.show&&nextPlan(r), best=r.show&&r.safe&&fastest(r.safe,'R');
  $('me').innerHTML=r.show?`<dl>${r.safe?`<div><dt>Du læser sikkert</dt><dd>${stageName(r.safe)}<small>${best?`højre hånd, op til ${best} BPM`:`højre hånd, cirka ${tens(paceFor(r.value,r.safe,'R'),Math.floor)} BPM`}</small></dd></div>`:''}<div class="work"><dt>Du arbejder på</dt><dd>${stageName(s.lv)}<small>${handName(s.h)}, ${s.bpm} BPM</small></dd></div></dl>
    <button type="button" class="act" data-me="go">Øv det nu</button>
    ${r.n<10?`<p>Det er et første bud. Når du har spillet ${10-r.n} nye stykker mere i Spil fra bladet, får du også et tal.</p>`:`<p>Dit niveau er <b class="lvl">${r.value.toFixed(1).replace('.',',')}</b>. <button type="button" class="see" data-me="line">Se, hvordan det har flyttet sig</button></p>`}${tripView(r)}`
  :r.failed?`<p class="big">Vi begynder med noderne.</p><p>Lær dem lidt ad gangen i Enkeltnoder, i ro og uden takt. Kom tilbage hertil, når du kan finde dem uden at tælle linjer.</p><button type="button" class="act" data-me="single">Gå til Enkeltnoder</button> <button type="button" class="hear" data-me="ask">Prøv de fire stykker igen</button>`
  :`<p class="big">Find dit niveau</p><p>Ét spørgsmål og fire korte stykker med højre hånd. Hvert stykke retter sig efter, hvordan det forrige gik. Det tager cirka tre minutter, og du kan stoppe når som helst.</p><button type="button" class="act" data-me="ask">Find mit niveau</button>
    ${old?'<p>Det, du har øvet indtil nu, blev gemt uden tempo, så det kan ikke laves om til et niveau. Det ligger her stadig, på de andre sider.</p>':''}<p>Du kan også bare spille. Efter 10 nye stykker i Spil fra bladet viser dit niveau sig af sig selv${r.n?`, og du har spillet ${r.n}`:''}.</p>`;
}
$('me').addEventListener('click',e=>{
  const b=e.target.closest('[data-me]');if(!b)return;
  if(b.dataset.me=='ask')return findAsk();if(b.dataset.me=='line')return toLine();if(b.dataset.me=='single'){show('single');return save()}
  goPlan(nextPlan());
});
function lineView(){
  const r=rating();GRAPHS.length=0;
  if(r.n<10){$('line2').innerHTML=`<p>Kurven begynder, når du har spillet 10 nye stykker i Spil fra bladet. Du har spillet ${r.n}.</p>`;return}
  const today12=new Date();today12.setHours(12,0,0,0);const days=r.line.map(p=>dayKey(new Date(p.t))), first=days[0], daily=first>back(28), mon=new Date(today12);mon.setDate(mon.getDate()-(mon.getDay()+6)%7);
  const size=daily?1:7, count=daily?Math.max(7,[...Array(28)].findIndex((_,i)=>back(i)<=first)+1):12, vs=[], at=[];
  for(let i=0;i<count;i++){const s=new Date(daily?today12:mon);s.setDate(s.getDate()-size*(count-1-i));const e=new Date(s);e.setDate(e.getDate()+size);const a=dayKey(s), z=dayKey(e), in2=r.line.filter((_,j)=>days[j]>=a&&days[j]<z);
    vs.push(in2.length?Math.max(0,in2[in2.length-1].v):null);at.push(s.toLocaleDateString('da-DK',{day:'numeric',month:'short'}))}
  const full=v=>v.toFixed(1).replace('.',',');GRAPHS.push({title:'Dit niveau',full,vs,at,txt:full,max:0,daily});
  $('line2').innerHTML='<figure><figcaption>Dit niveau</figcaption><p>1 til 6 er niveauerne i Spil fra bladet ved 60 BPM med højre hånd. Et højere tempo eller begge hænder tæller som sværere.</p><div class="plot" data-g="0"></div></figure>';plots();
}
award();signIn();

/* ---------- Settings and modes ---------- */
const SET=['scway','scloop','sctype','scroot','schand','scspd','scnext','fkind','fnames','ask','expr','pkeys','scale','fing','fingall','tune','ahead','tell','roll','pool','rounds','pace','strict','lv','hands','meter','bars','bpm','metro','line','spd','fclef','range','flen','leap','reach','picks','names','sound','look','piano','beatsound'];
const radio=n=>document.querySelector(`[name=${n}]:checked`).value;
// The menu: one card for each mode, with a small picture drawn from the same notes
const CARDS=[
  {m:'single',name:'Enkeltnoder',text:'Én node ad gangen i dit eget tempo. Lær navnene lidt ad gangen, eller øv afstanden fra node til node. Her tæller intet med i Fremgang.',notes:[['R',32,2,150]]},
  {m:'stream',name:'Nodestrøm',text:'Noder eller akkorder glider ind fra højre. Tryk på hver af dem, før den når den røde linje. Tæller med i Fremgang.',notes:[['L',24,2,120],['R',33,2,175],['L',19,2,230]],line:78},
  {m:'scales',name:'Skalaer',text:'Spil skalaer op og ned med de rigtige fingre, én hånd ad gangen eller begge sammen. Her tælles intet.',notes:[['R',28,2,95],['R',29,2,120],['R',30,2,145],['R',31,2,170],['R',32,2,195],['R',33,2,220]]},
  {m:'sight',name:'Spil fra bladet',text:'Et nyt tilfældigt stykke hver gang, kun rytmen, eller en let melodi, du kender. Med metronom og for én eller begge hænder. Du kan høre hvert stykke først.',notes:[['R',28,2,95],['R',30,2,135],['R',32,4,175],['L',21,8,95],['R',31,2,230]],bar:215},
  {m:'stats',name:'Fremgang',text:'Din øvekalender, hvor godt du kan hver node, og om du bliver bedre.',pic:`<g fill="var(--data)">${[22,34,30,48,44,62,76].map((v,i)=>`<path d="M${34+i*30} ${118-v}h20v${v}h-20z"/>`).join('')}</g>${rule(24,118,246,118,1.3)}`},
  {m:'theory',name:'Teori',text:'Korte lektioner om noder, rytme, skalaer, tonearter og akkorder. Hver skala med fingre.',notes:[['R',28,2,100],['R',30,2,100],['R',32,2,100],['R',31,2,185],['R',33,2,185],['R',35,2,185]]},
  {m:'goals',name:'Udfordringer',text:'Hold din streak i gang, og arbejd hen imod mål, hver med en bronze-, en sølv- og en guldmedalje.',pic:['#b0713a','#9aa1a8','#d9a514'].map((c,i)=>`<g transform="translate(${65+i*70} ${i==1?66:74})"><path d="M-15 -52h13l10 34h-13zM15 -52h-13l-10 34h13z" fill="var(--data)"/><circle r="23" fill="${c}"/><circle r="16" fill="none" stroke="#fff" stroke-width="1.5" opacity=".7"/></g>`).join('')}
];
const TOURED='nodetraener-tour';
function cards(){
  let seen=false;try{seen=!!localStorage.getItem(TOURED)}catch{}
  // The guide stands first until it has been opened, and then last.
  const help={m:'tour',name:seen?'Sådan virker det':'Ny her?',text:seen?'Den korte guide til siden: hvad tanken er, og hvordan du bruger hver del.':'Begynd med den korte guide: hvad tanken med siden er, og hvordan du bruger hver del. Det tager omkring to minutter.',pic:`<g transform="translate(135 ${rowH(7,true)/2})"><circle r="40" fill="none" stroke="currentColor" stroke-width="3"/><text y="18" text-anchor="middle" style="font:700 54px 'Old Standard TT',Georgia,serif;fill:currentColor">?</text></g>`,fresh:!seen};
  $('cards').innerHTML=(seen?[...CARDS,help]:[help,...CARDS]).map(c=>`<button type="button" data-go="${c.m}"${c.fresh?' data-new':''}><svg viewBox="0 0 270 ${rowH(7,true)}" aria-hidden="true">${c.pic||staves(['R','L'],7,14,268,0)}${(c.notes||[]).map(([h,d,u,x])=>noteSvg({h,d,u,st:''},x,btm(h,7,true),7)).join('')}${c.bar?rule(c.bar,btm('R',7,true)-28,c.bar,btm('L',7,true),1.2):''}${c.line?`<path class="cur" d="M${c.line} 14V${rowH(7,true)-14}"/>`:''}</svg><strong>${c.name}</strong><span>${c.text}</span></button>`).join('');
}
cards();
$('cards').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.go=='tour')return tourTo(0);show(b.dataset.go);save()});
/* The guide for new players: what the page is for, and how to use each part. */
const tourGo=list=>`<ol>${list.map(([m,name,text])=>`<li><button type="button" data-go="${m}"><strong>${name}</strong><span>${text}</span></button></li>`).join('')}</ol>`;
const TOUR=[
  ()=>['Hvad siden er til',sheet([28,30,32,31].map((d,k)=>({h:'R',d,u:2,k})),{gap:44}),
    `<p>At læse noder er at se en node og finde tangenten uden at skulle tænke over det. Det er en vane, og vaner kommer af at øve lidt og tit, ikke af lange aftener.</p><p>Derfor begynder du roligt med én node ad gangen. Så kommer noderne i takt, og til sidst spiller du hele stykker, du aldrig har set før.</p>`],
  ()=>['Dit klaver',board(60,76,{},true),
    `<p>Forbind et digitalklaver med et USB-kabel, så kan siden høre, hvad du spiller. Brug Chrome eller Edge, og tryk på klaverknappen øverst til højre. Grønt betyder, at det er forbundet.</p><p>Intet klaver i nærheden? Tryk på tangenterne på skærmen eller på bogstaverne C, D, E, F, G, A og B på dit tastatur. Den røde prik er midter‑C.</p>`],
  ()=>['Vejen fra én node til et helt stykke','',
    `<p>Tag dem i denne rækkefølge. Tryk på en for at gå dertil.</p>`+tourGo([['single','Enkeltnoder','Lær, hvor hver node ligger, helt uden hast. Begynd her, hvis du er ny.'],['stream','Nodestrøm','De samme noder, men de bevæger sig. Det gør dig hurtig.'],['scales','Skalaer','Lærer dine fingre, hvor de skal hen.'],['sight','Spil fra bladet','Nye stykker i takt. Begynd på niveau 1 med én hånd.']])],
  ()=>['En god dag med øvelse','',
    `<p>Tryk på <b>Dagens øvelse</b> på forsiden. Den tager omkring 10 minutter: først de noder, du har mest brug for, så Nodestrøm og til sidst ét stykke.</p><p>Spil lidt Nodestrøm eller Spil fra bladet i takt hver dag for at holde din streak i gang. Ti minutter om dagen er bedre end en time om søndagen.</p><p>Gå efter cirka 9 rigtige ud af 10. Får du færre, så sæt farten eller niveauet ned. Er alle rigtige, så skru lidt op.</p>`],
  ()=>['Tilpas det til dig',`<svg viewBox="0 0 200 112" aria-hidden="true"><rect x="2" y="2" width="196" height="108" rx="8" fill="none" stroke="var(--line)" stroke-width="2"/><rect x="3" y="18" width="62" height="76" rx="5" fill="color-mix(in srgb,var(--data) 16%,var(--bg))" stroke="var(--data)" stroke-width="2"/><path d="M14 36h40M14 50h40M14 64h40M14 78h26" stroke="var(--data)" stroke-width="3"/>${[0,1,2,3,4].map(i=>rule(84,42+i*8,184,42+i*8,1.2)).join('')}${railed.matches?'<path d="M70 92l-12 -14v19l5 -4l3 7l4 -2l-3 -6z" fill="var(--ink)"/>':''}</svg>`,
    railed.matches?`<p>Hver del har sine egne indstillinger. Før musen hen til <b>Indstillinger</b> i venstre kant, så glider menuen ud. Den lukker selv, når du flytter musen væk.</p><p>Der vælger du noder, hænder, fart, metronom og meget mere. Peg på et valg, så viser en lille tegning tit, hvad det betyder.</p>`:`<p>Hver del har sine egne indstillinger. På en lille skærm trykker du på knappen med de tre streger. Her på forsiden står de nederst.</p><p>Der vælger du noder, hænder, fart, metronom og meget mere.</p>`],
  ()=>['Se, at du bliver bedre','',
    `<p>Du behøver ikke at holde styr på noget. Det gør siden for dig.</p>`+tourGo([['level','Find dit niveau','Ét spørgsmål og fire korte stykker viser, hvor du skal begynde.'],['stats','Fremgang','Dit niveau, hvilke noder du kan, og hvordan det ændrer sig over tid.'],['goals','Udfordringer','Mål at arbejde hen imod, med medaljer.'],['theory','Teori','Slå op her, når du møder et tegn eller et ord, du ikke kender.']])+`<p>Det, du spiller, gemmes kun i denne browser.</p>`]
];
let tourAt=0;
function tourTo(i){
  const last=i==TOUR.length-1, [title,pic,text]=TOUR[i]();tourAt=i;
  $('gd-tbody').innerHTML=`<h3 id="gd-tt" tabindex="-1">${title}</h3>${pic?`<div class="pic music">${pic}</div>`:''}${text}`;$('gd-tbody').scrollTop=0;
  $('gd-tdots').textContent=`${i+1} af ${TOUR.length}`;$('gd-tback').disabled=!i;$('gd-tnext').textContent=last?'Kom i gang':'Næste';
  if(!$('tour').open){railShow(false);$('tour').showModal();try{localStorage.setItem(TOURED,1)}catch{}}
  $('gd-tt').focus({preventScroll:true});
}
const tourEnd=m=>{$('tour').close();if(m=='level')return findAsk();if(m){show(m);save()}};
$('gd-tback').addEventListener('click',()=>tourTo(tourAt-1));$('gd-tnext').addEventListener('click',()=>tourAt<TOUR.length-1?tourTo(tourAt+1):tourEnd('single'));
$('gd-tclose').addEventListener('click',()=>tourEnd());$('tour').addEventListener('close',()=>cards());
$('tour').addEventListener('pointerdown',e=>{if(e.target==$('tour'))tourEnd()});
$('gd-tbody').addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)tourEnd(b.dataset.go)});
$('tour').addEventListener('keydown',e=>{e.stopPropagation();const to=tourAt+({ArrowRight:1,ArrowLeft:-1}[e.key]||0);if(to!=tourAt&&TOUR[to])tourTo(to)});
/* Today's practice: three timed steps. It never cuts anyone off, it only says when it is time to move on. */
const STEPS=[['Dine svage noder',180,'single'],['Nodestrøm',180,'stream'],['Ét stykke i Spil fra bladet',240,'sight']];
let guide=null;
// How far today's practice has come. Only time spent in the step itself counts, and it is kept in the browser until midnight.
const TODAY='nodetraener-today';
const stepText=(i,used,name)=>{const left=Math.ceil(STEPS[i][1]-used);return `Trin ${i+1} af ${STEPS.length}: ${name}. ${left>60?`${Math.ceil(left/60)} minutter`:left>15?'1 minut':'Et par sekunder'} tilbage.`};
function pickUp(){
  let s=null;try{s=JSON.parse(localStorage.getItem(TODAY))}catch{}
  if(!s||s.day!=dayKey()||!(s.i>=0)||!(s.used>=0))return null;
  let {i,used}=s;if(i<STEPS.length&&used>=STEPS[i][1]){i++;used=0}
  return i||used>=10?{i,used}:null;
}
const keepToday=(i,used)=>{try{localStorage.setItem(TODAY,JSON.stringify({day:dayKey(),i,used}))}catch{}};
const firstName=()=>FIRST[firstStep()], USUALLY=[$('daily').children[0].textContent,$('daily').children[1].textContent];
function dailyText(){
  const p=pickUp(), on=p&&p.i<STEPS.length;
  $('daily').children[0].textContent=on?'Fortsæt dagens øvelse':USUALLY[0];
  $('daily').children[1].textContent=on?stepText(p.i,p.used,p.i?STEPS[p.i][0]:firstName()):p?'Færdig for i dag. Godt gået! Du kan tage den en gang til.':USUALLY[1];
}
function guiding(){
  if(!guide)return;
  if(guide.find){if(mode=='sight'&&guide.find.over&&!run)$('next').hidden=false;const here=mode=='sight', text=here?`Dit niveau: stykke ${Math.min(STARTS,guide.find.n+(guide.find.over?0:1))||1} af ${STARTS}. Højre hånd.`:'Niveautesten venter på dig i Spil fra bladet.';if($('gtext').textContent!=text)$('gtext').textContent=text;$('gnext').hidden=here;$('gnext').textContent='Fortsæt';return}
  const [,sec,where]=STEPS[guide.i], here=mode==where, name=guide.i==0&&FIRST[$('pool').value]||STEPS[guide.i][0], last=guide.i==STEPS.length-1;
  if(here&&!document.hidden)guide.used+=now()-guide.last;guide.last=now();keepToday(guide.i,guide.used);
  const text=!here?`Dagens øvelse venter ved trin ${guide.i+1}: ${name}.`:guide.used<sec?stepText(guide.i,guide.used,name):last?'Det var dagens øvelse. Godt gået!':`Så er det tid til trin ${guide.i+2}: ${STEPS[guide.i+1][0]}. Gør først det færdigt, du er i gang med.`;
  if($('gtext').textContent!=text)$('gtext').textContent=text;
  $('gnext').textContent=!here?'Fortsæt':last?'Se Fremgang':'Næste trin';
}
document.addEventListener('visibilitychange',()=>{if(guide&&!document.hidden)guide.last=now()});
// What the first step is about. Nobody starts from C again after doing well on many notes.
function firstStep(){if(weakest().length)return 'weak';const o=lately();return Object.keys(o).filter(k=>k.length==3&&o[k][0]>=4).length>=12||Object.keys(learnt).filter(k=>learnt[k]>=SURE).length>=24?'all':'grow'}
const FIRST={weak:'Dine svage noder',all:'Alle noder',grow:'Nye noder'};
// What each step needs, whatever was chosen before. The player's own choices come back when the practice ends.
const NEEDS=[()=>({ask:'name',pool:firstStep(),rounds:'0'}),()=>({fkind:'one',fclef:'B'}),()=>({pace:'beat',again:false,...($('tune').value=='rhythm'?{tune:'random'}:{})})];
const valueOf=i=>$(i).type=='checkbox'?$(i).checked:$(i).value, put=(i,v)=>{if($(i).type=='checkbox')$(i).checked=v;else $(i).value=v};
function guideTo(i,used=0){
  if(i==0){picked=null;$('c-both').checked=true}
  const set=NEEDS[i]();for(const k in set){if(!(k in guide.keep))guide.keep[k]=valueOf(k);put(k,set[k])}
  if(i==2)P=null;
  Object.assign(guide,{i,used,last:now()});$('guide').hidden=false;
  labels();show(STEPS[i][2]);guiding();
}
function guideEnd(to,done){
  guiding();if(done)keepToday(STEPS.length,0);
  if('tune' in guide.keep)P=null;for(const k in guide.keep)put(k,guide.keep[k]);$('c-'+guide.clef).checked=true;
  clearInterval(guide.timer);guide=null;$('guide').hidden=true;$('gnext').hidden=false;document.body.classList.remove('finding');labels();show(to);save();
}
function daily(again){const p=again?null:pickUp();guide={keep:{},clef:radio('clef'),timer:setInterval(guiding,1000)};if(p&&p.i<STEPS.length)guideTo(p.i,p.used);else guideTo(0)}
$('daily').addEventListener('click',()=>daily());
$('plan').addEventListener('click',e=>{if(e.target.closest('.over')){$('plan').hidden=true;$('inside').setAttribute('aria-expanded',false);daily(true)}});
function plan(){
  const was=picked;picked=null;const weak=weakest(), o=lately(), kind=firstStep();picked=was;
  const p=pickUp(), at=p?p.i:-1, old={};
  for(const s of [NEEDS[1](),NEEDS[2]()])for(const k in s){old[k]=valueOf(k);put(k,s[k])}labels();
  const [a,b]=reach(), names=weak.map(k=>`${noteName(k)} i ${k[0]=='R'?'G':'F'}‑nøglen (${pct(o[k][1],o[k][0])} %)`);
  const say=[weak.length?`I dag: <b>${names.slice(0,-1).join(', ')}${names.length>1?' og ':''}${names[names.length-1]}</b>. Det er de noder, du oftest ikke har ramt i første forsøg de sidste 30 dage.${weak.length<6?' Nogle noder tæt på er også med.':''}`:kind=='all'?'Du har ingen svage noder lige nu, så alle noder er med. Dem, du er langsom til, kommer oftere.':'Der er ingen svage noder endnu, så du lærer noderne nogle få ad gangen. Når du har spillet Nodestrøm eller Spil fra bladet, finder dette trin selv dine svage noder.',
    `${picking()?`De noder, du har valgt: <b>${picking().slice().sort((x,y)=>x.d-y.d).map(n=>noteName(n.h+n.d)).join(', ')}</b>`:`Enkelte noder i begge nøgler, fra <b>${noteName('L'+a)}</b> til <b>${noteName('R'+b)}</b>`}, ${$('spd').value} noder i minuttet. Noder, du ikke når eller er længe om at finde, kommer oftere.`,
    `<b>${$('open').textContent}</b>, ${$('bpm').value} slag i minuttet. Det er det, du sidst valgte i Spil fra bladet.`];
  for(const k in old)put(k,old[k]);labels();
  $('plan').innerHTML=`<ol>${STEPS.map(([n,s],i)=>`<li${i<at?' data-past':''}><strong>${i==0?FIRST[kind]:n}</strong> <span>${i<at?'Færdig ✓':s/60+' minutter'}</span><p>${say[i]}</p></li>`).join('')}</ol><p>Du får besked, når det er tid til næste trin, men du bliver aldrig afbrudt. Du kan stoppe når som helst og fortsætte senere samme dag.</p>${at>=0&&at<STEPS.length?'<button type="button" class="over">Begynd forfra med trin 1</button>':''}`;
}
{const box=$('today'), p=$('plan'), i=$('inside');let wait;
  const open=on=>{clearTimeout(wait);if(on==!p.hidden)return;if(on)plan();p.hidden=!on;if(on)p.style.maxHeight=Math.max(200,document.querySelector('main').getBoundingClientRect().bottom-box.getBoundingClientRect().bottom-16)+'px';i.setAttribute('aria-expanded',on)};
  box.addEventListener('pointerenter',e=>{if(e.pointerType=='mouse')wait=setTimeout(open,140,true)});
  box.addEventListener('pointerleave',e=>{if(e.pointerType=='mouse'){clearTimeout(wait);wait=setTimeout(open,180,false)}});
  let mouse=false;i.addEventListener('pointerdown',e=>mouse=e.pointerType=='mouse');
  i.addEventListener('click',()=>{open(mouse||p.hidden);mouse=false});
  box.addEventListener('keydown',e=>{if(e.key=='Escape')open(false)});
  box.addEventListener('focusout',e=>{if(!box.contains(e.relatedTarget)&&!box.matches(':hover'))open(false)});
  $('daily').addEventListener('click',()=>open(false))}
$('gnext').addEventListener('click',()=>{if(guide.find){show('sight');return guiding()}const w=STEPS[guide.i][2];if(mode!=w){show(w);return guiding()}if(guide.i==STEPS.length-1)guideEnd('stats',true);else guideTo(guide.i+1)});
$('gend').addEventListener('click',()=>guideEnd('menu'));
$('home').addEventListener('click',()=>{if(guide)return guideEnd('menu');show('menu');save()});
const save=()=>{try{const own=guide?guide.keep:{}, s={after:1,clef:guide?guide.clef:radio('clef'),mode:guide?'menu':mode,zoom,topic:radio('topic')};for(const i of SET)s[i]=i in own?own[i]:valueOf(i);localStorage.setItem('nodetraener',JSON.stringify(s))}catch{}};
const names=()=>$('keys').classList.toggle('hide',!$('names').checked);
const paper=()=>{document.documentElement.dataset.look=$('look').value;document.body.classList.toggle('nopiano',!$('piano').checked)};
// The piece settings are folded away where they would push the music off the screen.
const roomy=()=>railed.matches||innerWidth>900&&innerHeight>=860;
const railed=matchMedia('(min-width:1000px) and (min-height:560px)'), RAILS=[['mset','menu'],['sset','single'],['piece','sight'],['fset','stream'],['scset','scales']].map(([i,s])=>({el:$(i),sec:$(s),spot:$(i).parentNode.insertBefore(document.createComment(i),$(i))}));
function dock(){
  document.body.classList.toggle('railed',railed.matches);
  for(const {el,sec,spot} of RAILS){el.classList.toggle('rail',railed.matches);if(el.id=='piece')el.classList.toggle('tools',!railed.matches);if(railed.matches)sec.prepend(el);else spot.after(el)}
  fold(roomy());
}
/* Each setting in the side menu is a row with its name and what is chosen. The real fields stay behind it and hold the value. */
const NAMED={from:'Første takt',to:'Sidste takt'}, OPTS=[];$('setslot').append($('setup'));
for(const {el} of RAILS)for(const f of el.querySelectorAll('select,input:not([type=hidden])')){
  const b=document.createElement('button'), lab=f.closest('label');b.type='button';b.className='opt';b.dataset.for=f.id;b.title=lab.title;
  b.innerHTML=`<span>${NAMED[f.id]||lab.firstChild.textContent.trim()||lab.textContent.trim()}</span><em></em>`;
  if(f.tagName=='SELECT'){b.setAttribute('aria-haspopup','listbox');b.setAttribute('aria-expanded',false)}
  lab.parentNode.insertBefore(b,f.id=='to'?lab.nextSibling.nextSibling:lab);OPTS.push([b,f]);
}
const USUAL={tune:'random',scale:'auto',meter:'4',strict:'medium',pace:'beat',again:false,fing:true,fingall:false,ahead:false,tell:false,line:'on',roll:'roll',expr:true,pkeys:true};
$('more').addEventListener('click',()=>{const on=$('extra').hidden;$('extra').hidden=!on;$('more').setAttribute('aria-expanded',on);flyShut()});
function rows(){const n=Object.keys(USUAL).filter(k=>($(k).type=='checkbox'?$(k).checked:$(k).value)!=USUAL[k]).length+(P&&($('from').value!=1||$('to').value!=P.bars)?1:0);$('more').lastChild.textContent=$('tune').value!='random'?$('tune').selectedOptions[0].textContent:n?n+' ændret':'';for(const [b,f] of OPTS){const on=f.checked, sel=f.tagName=='SELECT';b.disabled=f.disabled;b.lastChild.textContent=sel?(f.selectedOptions[0]||{}).textContent||'':on?'Til':'Fra';if(!sel){b.setAttribute('aria-pressed',on);b.classList.toggle('off',!on)}}}
let opened=null;
// A small picture beside a setting, so a choice can be seen and not only read. Each gives the drawing and a line under it.
const HEADS=(list,ends)=>{ // the notes in a row from low to high, without stems
  const S=10, hs=['R','L'].filter(h=>list.some(x=>x.h==h)), both=hs.length>1, x1=both?2*S:2, few=list.length<8, g=few?24:13, ns=list.slice().sort((a,b)=>a.d-b.d||(a.h<b.h?-1:1)), W=Math.max(150,x1+5*S+ns.length*g+10);
  const low=Math.min(...ns.map(x=>x.d)), high=Math.max(...ns.map(x=>x.d));let s=staves(hs,S,x1,W-2,0)+rule(W-2,btm(hs[0],S,both)-4*S,W-2,btm(hs[hs.length-1],S,both),2);
  ns.forEach((n,i)=>{const b=btm(n.h,S,both), st=n.d-staffOf(n.h).bottom, x=x1+5*S+i*g;let q='';for(let l=-2;l>=st;l-=2)q+=rule(x-.3*S,b-l*S/2,x+1.48*S,b-l*S/2,1.5);for(let l=10;l<=st;l+=2)q+=rule(x-.3*S,b-l*S/2,x+1.48*S,b-l*S/2,1.5);
    s+=q+`<g style="color:${ends&&(n.d==low||n.d==high)?'var(--data)':'var(--ink)'}">${glyph(G.black,x,b-st*S/2,S)}</g>`});
  const y=n=>btm(n.h,S,both)-(n.d-staffOf(n.h).bottom)*S/2, top=Math.min(btm(hs[0],S,both)-5.5*S,...ns.map(n=>y(n)-S)), bot=Math.max(btm(hs[hs.length-1],S,both)+2.5*S,...ns.map(n=>y(n)+S));
  return [`<svg viewBox="0 ${top} ${W} ${bot-top}">${s}</svg>`,low==high?nameD(low):list.length<5?[...new Set(ns.map(x=>nameD(x.d)+Math.floor(x.d/7)))].join(', '):`${nameD(low)+Math.floor(low/7)} – ${nameD(high)+Math.floor(high/7)}`,W*.72+26]};
const LINEAT=(items,x,more='')=>sheet(items,{gap:30}).replace('</svg>',`<path d="M${x} 28V92" stroke="var(--red)" stroke-width="2.5"/>${more}</svg>`);
const SHOWS={
  fnames:v=>[sheet([28,30,32].map(d=>({h:'R',d,k:0,u:2})).concat([31,33,35].map(d=>({h:'R',d,k:1,u:2}))),{gap:60,over:v=='on'?(X,b,S)=>['C','F'].map((c,k)=>`<text x="${X(k)+.6*S}" y="${S*1.3}" style="font-size:18px">${c}</text>`).join(''):undefined}),''],
  sctype:v=>{const q=SCALES[v], a=$('scroot').value, root=!q.tab?'C':q.tab[a]?a:q.tab[TWIN[a]]?TWIN[a]:'C';return [sheet(scaleOf(v,root,'R').map(n=>({...n,f:null})),{gap:v=='chromatic'?24:28}),scaleOf(v,root,'R').map(nm).join(' '),250]},
  scroot:v=>SCALES[$('sctype').value].tab?[sheet(scaleOf($('sctype').value,v,'R').map(n=>({...n,f:null})),{gap:28}),scaleOf($('sctype').value,v,'R').map(nm).join(' '),250]:null,
  schand:v=>[sheet([0,1,2,3].flatMap(k=>[v!='L'&&{h:'R',d:28+k,u:2,k},v!='R'&&{h:'L',d:21+k,u:2,k}].filter(Boolean)),{hands:['R','L'],gap:30,places:4}),''],
  scway:v=>[sheet((v=='up'?[28,29,30,31,32]:v=='down'?[32,31,30,29,28]:[28,29,30,31,32,31,30,29,28]).map((d,k)=>({h:'R',d,u:2,k})),{gap:v=='both'?24:30}),'',v=='both'?230:176],
  fkind:v=>[sheet(v=='one'?[30,33,31,34].map((d,k)=>({h:'R',d,k,u:2})):(v=='chord'?[[28,30,32],[31,33,35]]:[[28,30,32],[30,32,35],[32,35,37]]).flatMap((c,k)=>c.map(d=>({h:'R',d,k,u:2}))),{gap:v=='one'?30:54}),v=='one'?'':v=='chord'?'C – F':'C – C – C'],
  leap:v=>{const n=+v, at=(d,k)=>({h:d<28?'L':'R',d,k,u:2}), wide=!n||n>7, ds=n?(wide?[35-n,35]:[30,30+n]):[35,19,31,23];
    return [sheet(ds.map(at),{hands:wide?['R','L']:['R'],gap:n?44:30}),n?ds.map(d=>noteName((d<28?'L':'R')+d)).join(' – '):'']},
  pool:v=>HEADS(choices(v)),
  range:v=>{if(v=='pick'){const ns=picks();return ns.length>1?HEADS(ns):null}const [a,b]=v=='own'?reach():PRESET[v];return HEADS(fhands().flatMap(h=>span(Math.max(a,h=='R'?28:DEEP),Math.min(b,h=='R'?TOP:28)).map(d=>({h,d}))),true)},
  fclef:v=>{const hs=v=='B'?['R','L']:[v], [a,b]=reach(['R','L']);return HEADS(hs.flatMap(h=>span(Math.max(a,h=='R'?28:DEEP),Math.min(b,h=='R'?TOP:28)).map(d=>({h,d}))))},
  hands:v=>{const R=[28,29,30,31], L=[24,23,22,21], on=(h,k)=>v=='B'||(v=='T'?(k<2)==(h=='R'):v==h);
    return [sheet([0,1,2,3].flatMap(k=>[on('R',k)&&{h:'R',d:R[k],u:2,k},on('L',k)&&{h:'L',d:L[k],u:2,k}].filter(Boolean)),{hands:['R','L'],gap:30,places:4}),'']},
  tune:v=>{if(v=='random')return [sheet(STAGES[$('lv').value][1],{gap:36}),''];
    if(v=='rhythm')return [sheet([{h:'R',d:34,u:2,k:0},{h:'R',d:34,u:1,k:1,pair:1},{h:'R',d:34,u:1,k:2,pair:-1},{h:'R',d:34,u:4,k:3}],{gap:36}),''];
    let k=0;const bars=[], items=TUNES[v].top.split('|').slice(0,2).flatMap((b,i)=>{if(i)bars.push(k);return b.split(' ').map(x=>{const [d,u]=x.split(':').map(Number);return {h:'R',d:28+d,u,k:k++}})});return [sheet(items,{gap:28,bars}),'',230]},
  scale:v=>{const K=KEYS[v];if(!K)return null;const lo=28+K.tonic, on=K.on.map(d=>nameD(d)+(K.sign>0?'♯':'♭'));
    return [sheet(span(lo,lo+7).map((d,k)=>({h:'R',d,u:2,k})),{sign:on.length?{n:on.length,sharp:K.sign>0}:null,gap:24}),on.length?on.join(', '):'Kun hvide tangenter',230]},
  meter:v=>[sheet(span(0,2*v-1).map(k=>({h:'R',d:k%v?32:28,u:2,k,t:k%v+1})),{time:+v,gap:26,bars:[+v]}),'',230],
  strict:v=>{const q=RULES[v], ends=['For tidligt','For sent'], X=s=>90+s*170;return [`<svg viewBox="0 0 180 86"><rect x="${X(-q.win)}" y="10" width="${X(q.win)-X(-q.win)}" height="52" rx="4" fill="var(--data)" opacity=".22"/><rect x="${X(-q.neat)}" y="10" width="${X(q.neat)-X(-q.neat)}" height="52" rx="4" fill="var(--data)" opacity=".4"/><path d="M90 4V68" stroke="var(--red)" stroke-width="2.5"/><g style="color:var(--ink)">${glyph(G.black,84,36,10)}</g><text x="2" y="82">${ends[0]}</text><text x="178" y="82" text-anchor="end">${ends[1]}</text></svg>`,{loose:'God plads',medium:'Lidt plads',strict:'Meget lidt plads'}[v]]},
  pace:v=>[LINEAT([30,31,32].map((d,k)=>({h:'R',d,u:2,k})),94,v=='beat'?'<path d="M100 22h22m-7 -6l7 6l-7 6" fill="none" stroke="var(--red)" stroke-width="2.5"/>':'<path d="M90 12v12M98 12v12" stroke="var(--red)" stroke-width="3.5"/>'),v=='beat'?'Linjen kører videre af sig selv':'Linjen venter på den rigtige tangent'],
  metro:v=>{const n=+v||1, one=(u,k)=>({h:'R',d:32,u,k});if(v=='0')return null;
    if(v=='bar'||v=='half'||n==1)return [sheet([0,1,2,3].map(k=>one(2,k)),{time:4,gap:30,over:(X,b,S)=>[0,1,2,3].filter(k=>v=='bar'?!k:v=='half'?!(k%2):1).map(k=>`<path d="M${X(k)+.1*S} ${b+2.4*S}h${S}l${-.5*S} ${-.9*S}z" fill="var(--red)"/>`).join('')}),'',200];
    return [sheet([...Array(2*n)].map((_,k)=>one(n==4?.5:1,k)),{gap:n==2?30:n==3?24:19,beams:[0,1].map(i=>[i*n,i*n+n-1,n==4?2:1]),over:(X,b,S)=>[...Array(2*n)].map((_,k)=>`<path d="M${X(k)+.1*S} ${b+2.4*S}h${S}l${-.5*S} ${-.9*S}z" fill="var(--red)" opacity="${k%n?.45:1}"/>`).join('')+(n==3?[1,4].map(k=>`<text x="${X(k)+6}" y="${b-5.6*S}" style="font:italic 600 15px Georgia,serif">3</text>`).join(''):'')}),'',200]},
  line:v=>v=='off'?null:v=='fade'?[LINEAT([30,31,32].map((d,k)=>({h:'R',d,u:2,k})),94).replace('stroke="var(--red)"','stroke="var(--red)" stroke-dasharray="4 5" opacity=".6"'),'Forsvinder, mens du spiller godt. Den kommer tilbage, når du laver en fejl.',210]:[LINEAT([30,31,32].map((d,k)=>({h:'R',d,u:2,k})),94),'Viser, hvor du er'],
  fingall:()=>[sheet([28,29,30,31,32,33].map((d,k)=>({h:'R',d,u:2,k,f:[1,2,3,1,2,3][k]})),{gap:30}),'1 er tommelfingeren'],
  fing:()=>[sheet([28,30,32].map((d,k)=>({h:'R',d,u:2,k,f:k?0:1})),{gap:30}),'1 er tommelfingeren'],
  ahead:()=>[sheet([30,31,32,31].map((d,k)=>({h:'R',d,u:2,k})),{gap:30,bars:[2]}).replace(/<g data-k="[01]"/g,'$& opacity=".15"'),'Takten, du spiller, toner ud'],
  tell:()=>{const q=sheet([{h:'R',d:30,u:2,k:0},{h:'R',d:31,u:2,k:1},{h:'R',d:33,u:2,k:2}],{gap:36});return [q.replace('</svg>',`<g style="color:var(--red)">${noteSvg({h:'R',d:32,u:2,st:''},115,80,10)}</g></svg>`),'Rød er den tangent, du trykkede på']},
  roll:v=>{const line=(y,o)=>`<g opacity="${o}">${[0,1,2,3,4].map(i=>rule(22,y+i*5,122,y+i*5,1.2)).join('')}</g>`;return [`<svg viewBox="0 0 160 92" style="color:var(--ink)">${line(6,.3)}${line(36,1)}${line(66,1)}<path d="${v=='jump'?'M134 46h14v30h-9m6 -6l-7 6l7 6':'M142 10V80m-7 -8l7 8l7 -8'}" fill="none" stroke="var(--red)" stroke-width="2.5"/></svg>`,v=='jump'?'Står stille og rykker, når en linje er slut':'Bevæger sig langsomt hele tiden']},
  expr:()=>[sheet([30,31,32,33].map((d,k)=>({h:'R',d,u:2,k})),{gap:30,slur:[0,3],dyn:'f'}),'f er kraftigt, p er svagt'],
  pkeys:()=>[board(60,64,{},true),'C: Start<br>D: Nyt stykke<br>E: Hør stykket']
};
function hop(b,id,v,right){
  const box=$('hop'), got=b&&SHOWS[id]&&SHOWS[id](v);box.hidden=!got;if(!got)return;
  const [svg,text,w=176]=got;box.innerHTML=svg+(text?`<span>${text}</span>`:'');box.style.width=Math.max(150,Math.min(330,w))+'px';
  const art=box.firstChild;if(!art.matches('.board')){const q=art.getBBox(), W=art.viewBox.baseVal.width;art.setAttribute('viewBox',`0 ${q.y-4} ${W} ${q.height+8}`)}
  const p=b.getBoundingClientRect();
  box.style.left=Math.min(right+8,innerWidth-box.offsetWidth-8)+'px';box.style.top=Math.max(8,Math.min(p.top+p.height/2-box.offsetHeight/2,innerHeight-box.offsetHeight-8))+'px';
}
for(const e of ['pointerover','focusin'])$('fly').addEventListener(e,x=>{const b=x.target.closest('button');if(b)hop(b,$('fly').dataset.f,b.dataset.v,$('fly').getBoundingClientRect().right)});
for(const [b,f] of OPTS)if(f.tagName!='SELECT'&&SHOWS[f.id]){b.title='';
  for(const e of ['pointerenter','focus'])b.addEventListener(e,()=>{if(railed.matches&&!opened&&(e=='pointerenter'||b.matches(':focus-visible')))hop(b,f.id,'',b.closest('.rail').offsetWidth)});
  for(const e of ['pointerleave','blur'])b.addEventListener(e,()=>{if(!opened)hop()})}
function flyShut(back){hop();if(!opened)return;$('fly').hidden=true;opened.setAttribute('aria-expanded',false);if(back)opened.focus();opened=null}
function flyOpen(b,f){
  flyShut();flyOpen.by=null;opened=b;b.setAttribute('aria-expanded',true);const fly=$('fly');
  fly.className=f.id=='from'||f.id=='to'?'num':f.id=='lv'?'pics':'';fly.dataset.f=f.id;fly.setAttribute('aria-label',b.firstChild.textContent);fly.innerHTML='';
  let group=null;
  for(const o of f.options){
    if(o.hidden)continue;
    const g=o.parentNode.tagName=='OPTGROUP'?o.parentNode:null;if(g&&g!=group){const h=document.createElement('b');h.textContent=g.label;fly.append(h)}group=g;
    const c=document.createElement('button');c.type='button';c.setAttribute('role','option');c.setAttribute('aria-selected',o.selected);c.textContent=o.textContent;
    if(f.id=='lv'){const [why,items]=STAGES[o.value];c.innerHTML=`<span><strong>${o.textContent}</strong><small>${why}</small></span><i class="music">${sheet(items,{gap:44})}</i>`}
    c.dataset.v=o.value;c.onclick=()=>{railWait=1200;flyShut(true);if(o.value=='pick'){const was=f.value;f.value='pick';rows();pickNotes(was=='pick'?undefined:was);return}if(o.value=='own'){f.value='own';rows();ownRange();return}if(!o.selected){f.value=o.value;f.dispatchEvent(new Event('change'))}rows()};fly.append(c);
  }
  fly.hidden=false;const p=b.getBoundingClientRect();
  fly.style.left=p.right+8+'px';fly.style.top=Math.max(8,Math.min(p.top-8,innerHeight-fly.offsetHeight-8))+'px';
  (fly.querySelector('[aria-selected=true]')||fly.querySelector('button')).focus({preventScroll:true});
}
{let wait=0;const own=OPTS.find(x=>x[1].id=='metro');
  for(const [b] of OPTS)b.addEventListener('pointerenter',e=>{clearTimeout(wait);if(e.pointerType!='mouse'||!railed.matches)return;
    if(b==own[0]){if(opened!=b)wait=setTimeout(()=>{flyOpen(...own);flyOpen.by=b},140)}else if(opened&&flyOpen.by==opened)wait=setTimeout(()=>{if(opened&&flyOpen.by==opened)flyShut()},200)});
  own[0].addEventListener('pointerleave',()=>{if(opened!=own[0])clearTimeout(wait)});$('fly').addEventListener('pointerenter',()=>clearTimeout(wait))}
for(const [b,f] of OPTS)b.addEventListener('click',()=>{if(f.tagName!='SELECT'){f.checked=!f.checked;f.dispatchEvent(new Event('change'));rows()}else if(opened==b&&flyOpen.by!=b)flyShut();else if(opened==b)flyOpen.by=null;else flyOpen(b,f)});
$('fly').addEventListener('keydown',e=>{
  const all=[...$('fly').querySelectorAll('button')], i=all.indexOf(document.activeElement), wideBy=$('fly').className=='num'?4:1, to={ArrowDown:i+wideBy,ArrowUp:i-wideBy,ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:all.length-1}[e.key];
  if(e.key=='Escape'||e.key=='Tab'){e.preventDefault();flyShut(true)}
  else if(to!=null){e.preventDefault();if(all[to])all[to].focus()}
  if(e.key!='Enter'&&e.key!=' ')e.stopPropagation();
});
addEventListener('pointerdown',e=>{if(opened&&!e.target.closest('#fly,.opt'))flyShut()});
addEventListener('resize',()=>flyShut());for(const e of ['wheel','touchmove'])document.querySelector('main').addEventListener(e,()=>flyShut(),{passive:true});
railed.addEventListener('change',()=>{railShow(false);dock();resize(zoom)});
let railTimer=0;
const railNow=()=>RAILS.find(x=>x.sec.id==mode), railOut=()=>document.body.classList.contains('railout');
function railShow(on){
  clearTimeout(railTimer);const x=railNow();if(on&&(!x||!railed.matches||run||F))return;
  if(!on)flyShut();
  document.body.classList.toggle('railout',on);$('edge').setAttribute('aria-expanded',on);
  for(const o of RAILS)o.el.inert=railed.matches?!(on&&o==x):!!(o.el.id=='piece'&&run);
}
// The menu closes when the mouse has been away from it and its list for a while: long enough to cross the gap between them, longer just after a choice.
let railLeft=0, railWait=500;
const railSoon=(on,ms)=>{clearTimeout(railTimer);railLeft=0;railTimer=setTimeout(on?()=>railShow(true):railCheck,ms)};
function railCheck(){
  if(document.querySelector('.rail:hover,#edge:hover,#fly:hover')){railLeft=0;if(document.querySelector('.rail:hover,#edge:hover'))railWait=500}
  else{railLeft=railLeft||performance.now();if(performance.now()-railLeft>=railWait){railWait=500;return railShow(false)}}
  railTimer=setTimeout(railCheck,60);
}
for(const e of [$('edge'),...RAILS.map(x=>x.el)]){
  e.addEventListener('pointerenter',v=>{if(v.pointerType=='mouse')railSoon(true,90)});
  e.addEventListener('pointerleave',v=>{if(v.pointerType=='mouse')railSoon(false,280)});
}
{let how='';$('edge').addEventListener('pointerdown',e=>how=e.pointerType);
$('edge').addEventListener('click',()=>{const open=how=='mouse'||!railOut();railShow(open);if(open&&!how&&railOut())railNow().el.querySelector('.opt:not(:disabled)').focus();how=''})}
addEventListener('pointerdown',e=>{if(railOut()&&!e.target.closest('.rail,#edge,#fly'))railShow(false)});
addEventListener('keydown',e=>{if(e.key=='Escape'&&railOut()&&!opened){const had=document.activeElement.closest('.rail');railShow(false);if(had)$('edge').focus()}});
addEventListener('focusin',e=>{if(railOut()&&!e.target.closest('.rail,#edge,#fly'))railShow(false)});

const fold=open=>{$('piece').hidden=!open;$('open').setAttribute('aria-expanded',open)};dock();
rows();
/* ---------- Theory: short lessons with something to press, and all the scales ---------- */
const TSTEP=[0,2,4,5,7,9,11], signed=a=>a>1?'x':a>0?'♯':a<0?'♭':'', nm=n=>nameD(n.d)+signed(n.alt||0);
// A note n steps up from d with the given number of half steps above the start, spelled on its own letter.
const up=(from,steps,half)=>{const d=from.d+steps;return {d,alt:midiN(from)+half-midiD(d)}};
const at=(name,oct=4)=>({d:7*oct+N.indexOf(name[0]),alt:name[1]=='♯'?1:name[1]=='♭'?-1:0});
/* A line of music. Each item is a note {h,d,alt,u,k,f,t}: k is its place from left to right, f its finger, t a word under it. */
function sheet(items,{hands=['R'],places,gap=58,sign,time,bars=[],id='',slur,dyn,beams=[],over,met}={}){
  const S=10, both=hands.length>1, n=places||Math.max(...items.map(x=>x.k))+1, x1=both?2*S:2, signs=sign?sign.n:0, x0=x1+5.6*S+signs*S+(time||met?3*S:0)+(items.some(x=>x.alt)&&!sign?1*S:0), W=x0+n*gap+6, H=rowH(S,both)+(both?2*S:2.6*S), X=k=>x0+k*gap;
  let s=staves(hands,S,x1,W-2,0)+rule(W-2,btm(hands[0],S,both)-4*S,W-2,btm(hands[hands.length-1],S,both),2);
  for(const h of hands){const b=btm(h,S,both), low=h=='L'?2:0;
    if(sign)(sign.sharp?[8,5,9,6,3,7,4]:[4,7,3,6,2,5,1]).slice(0,signs).forEach((st,i)=>s+=glyph(sign.sharp?G.sharp:G.flat,x1+(4+i)*S,b-(st-low)*S/2,S));
    if(time)s+=glyph(time==3?G.three:G.four,x1+(4.2+signs)*S,b-3*S,S)+glyph(G.four,x1+(4.2+signs)*S,b-S,S)}
  if(met){const b=btm('R',S,both), x=x1+(4.2+signs)*S;s+=Array.isArray(met)?glyph(G[met[0]],x,b-3*S,S)+glyph(G[met[1]],x,b-S,S):glyph(G[met],x,b-2*S,S)}
  for(const k of bars)s+=rule(X(k)-gap*.3,btm(hands[0],S,both)-4*S,X(k)-gap*.3,btm(hands[hands.length-1],S,both),1.4);
  const beamOf=x=>{const o=items.find(y=>y.k==x.k+x.pair), b=btm(x.h,S,both), y=n=>b-(n.d-staffOf(n.h).bottom)*S/2;return {up:true,y:Math.min(y(x),y(o))-3.3*S}};
  for(const x of items)if(x.pair==1){const y=beamOf(x).y;s+=`<path d="M${X(x.k)+1.18*S-1.4} ${y}H${X(x.k+1)+1.18*S}" stroke="currentColor" stroke-width="${.5*S}"/>`}
  // beams:[[first place, last place, how many lines]]
  const group=x=>beams.find(g=>x.k>=g[0]&&x.k<=g[1]), topOf=f=>{const g=beams.find(o=>f[0]>=o[0]&&f[1]<=o[1]);return Math.min(...items.filter(x=>!x.rest&&group(x)==g).map(x=>btm(x.h,S,both)-(x.d-staffOf(x.h).bottom)*S/2))-3.4*S};
  for(const g of beams)for(let i=0;i<g[2];i++){const y=topOf(g)+i*.78*S;s+=`<path d="M${X(g[0])+1.18*S-1.4} ${y}H${X(g[1])+1.18*S}" stroke="currentColor" stroke-width="${.5*S}"/>`}
  for(const x of items){
    const b=btm(x.h,S,both), px=X(x.k), st=x.d-staffOf(x.h).bottom, y=b-st*S/2;
    if(x.rest){s+=`<g data-k="${x.k}">${glyph(G[x.rest]||G.rest,px,b-(x.rest=='rest1'?3:2)*S,S)}</g>${x.t?`<text x="${px+.6*S}" y="${b+2*S}">${x.t}</text>`:''}`;continue}
    const chord=items.filter(o=>o.h==x.h&&o.k==x.k), stem=st<4;
    s+=`<g data-k="${x.k}" data-m="${midiN(x)}" class="tn">${x.alt&&!(sign&&!x.show)?x.alt>1?`<path d="M${px-1.15*S} ${y-.42*S}l${.84*S} ${.84*S}m0 ${-.84*S}l${-.84*S} ${.84*S}" stroke="currentColor" stroke-width="2.4"/>`:glyph(x.alt>0?G.sharp:G.flat,px-1.25*S,y,S):''}${noteSvg({...x,st:''},px,b,S,x.pair?beamOf(x):group(x)?{up:true,y:topOf(group(x))}:chord.length>1?{up:true,y:Math.min(...chord.map(o=>b-(o.d-staffOf(o.h).bottom)*S/2))-3.5*S,chord:1}:null)}<rect x="${px-.7*S}" y="${y-S}" width="${2.6*S}" height="${2*S}" fill="transparent"/></g>`;
    const cx=px+.6*S;
    if(x.nat)s+=glyph(G.nat,px-1.1*S,y,S);
    if(x.mark)s+=x.mark=='marc'||x.mark=='ferm'?glyph(G[x.mark],cx-(x.mark=='ferm'?1.2:.5)*S,Math.min(b-4*S,y-(stem||group(x)?3.5:.5)*S)-.7*S,S):glyph(G[x.mark],cx-.68*S,y+(stem?1.6:-1.3)*S,S);
    if(x.dot)s+=`<circle cx="${cx}" cy="${y+1.5*S}" r="${.2*S}" fill="currentColor"/>`;
    if(x.f)s+=`<text class="finger" x="${cx}" y="${x.h=='L'?Math.max(b,y+(stem?.5:3.5)*S)+1.8*S:Math.min(b-4*S,y-(stem?3.5:.5)*S)-.7*S}" style="font-size:16px">${x.f}</text>`;
    if(x.t)s+=`<text x="${cx}" y="${both?btm('R',S,true)+3.7*S:chord.length>1?Math.max(b,...chord.map(o=>b-(o.d-staffOf(o.h).bottom)*S/2+.5*S))+2*S:Math.max(b,y+(stem?.5:3.5)*S)+2*S}">${x.t}</text>`;
  }
  if(slur){const [a,z]=slur.map(k=>items.find(x=>x.k==k)), y=n=>btm('R',S,both)-(n.d-staffOf('R').bottom)*S/2+.95*S, p=X(a.k)+.6*S, q=X(z.k)+.6*S, m=(p+q)/2, c=Math.max(y(a),y(z))+1.7*S;s+=`<path d="M${p} ${y(a)}Q${m} ${c} ${q} ${y(z)}Q${m} ${c+.45*S} ${p} ${y(a)}Z" fill="currentColor"/>`}
  if(dyn)s+=glyph(G[dyn],X(0),btm('R',S,both)+4.6*S,S);
  if(over)s+=over(X,btm('R',S,both),S,W);
  return `<svg viewBox="0 0 ${W} ${H}" style="max-width:${W}px" role="img" aria-label="${items.filter(x=>!x.rest).map(nm).join(', ')} på nodelinjerne">${s}</svg>`;
}
// A piece of keyboard from lo to hi. marks: {midi: {t: text in the dot, n: name}}
function board(lo,hi,marks={},names=false){
  const w=34, H=118, white=m=>SEMI.includes(m%12);let a='', b='', x=0, dots='';
  for(let m=lo;m<=hi;m++){
    const k=marks[m];let cx;
    if(white(m)){cx=x+w/2;a+=`<g data-m="${m}" class="tk"><rect x="${x+.8}" y="1" width="${w-1.6}" height="${H}" rx="3" fill="#fff" stroke="#8d8487"/>${names||k&&k.n?`<text x="${cx}" y="${H-7}" style="font-size:13px" fill="#151213">${k&&k.n||N[SEMI.indexOf(m%12)]}</text>`:''}</g>`;x+=w;if(k&&k.t!=null)dots+=`<g data-m="${m}" class="td"><circle cx="${cx}" cy="${H-34}" r="11"/><text x="${cx}" y="${H-29}">${k.t}</text></g>`}
    else{cx=x;b+=`<g data-m="${m}" class="tk"><rect x="${cx-10}" y="1" width="20" height="${H*.62}" rx="2" fill="#221d1f" stroke="#8d8487" stroke-width=".6"/>${k&&k.n?`<text x="${cx}" y="16" style="font-size:11px;fill:#fff">${k.n}</text>`:''}</g>`;if(k&&k.t!=null)dots+=`<g data-m="${m}" class="td"><circle cx="${cx}" cy="${H*.62-15}" r="9.5"/><text x="${cx}" y="${H*.62-10}">${k.t}</text></g>`}
  }
  return `<svg class="board" viewBox="0 0 ${x} ${H+2}" style="max-width:${x*1.15}px" role="img" aria-label="Klaverets tangenter">${a}${b}${dots}</svg>`;
}
/* Playing an example: steps are {t (beats), m (keys), len, k (place in the music), click}. The notes and keys light up as they sound. */
let demo=null;
function demoStop(){if(!demo)return;demo.timers.forEach(clearTimeout);demo.box.querySelectorAll('.sounds,.on').forEach(e=>e.classList.remove('sounds','on'));if(demo.b)demo.b.textContent=demo.name;clear();if(ac)hush();demo=null}
function demoPlay(box,b,steps,bpm=84){
  const same=demo&&demo.b==b;demoStop();if(same||!steps)return;audio();
  const spb=60/bpm, d=demo={box,b,name:b?b.textContent:'',timers:[]};if(b)b.textContent='■ Stop';
  const later=(f,t)=>d.timers.push(setTimeout(f,t*1000));
  for(const s of steps)later(()=>{
    if(s.click!=null)tick(s.click==1,0);
    if(!s.m)return;
    for(const m of s.m)tone(m,0,(s.len||1)*spb*1.02,s.v||(s.m.length>1?.7:.95));
    clear();s.m.forEach(m=>light(m,true));
    box.querySelectorAll('.sounds,.on').forEach(e=>e.classList.remove('sounds','on'));
    if(s.k!=null)box.querySelectorAll(`.tn[data-k="${s.k}"]`).forEach(e=>e.classList.add('sounds'));
    for(const m of s.m)box.querySelectorAll(`.tk[data-m="${m}"],.td[data-m="${m}"]`).forEach(e=>e.classList.add('on'));
  },.05+s.t*spb);
  later(demoStop,.15+Math.max(...steps.map(s=>s.t+(s.len||1)))*spb);
}
// What each stage of Sight reading adds, shown when a stage is chosen
const pic=(...a)=>a.map(([d,u,o],k)=>({h:'R',d,u,k,...o}));
const STAGES={
  1:['Kun trin til nabonoden.',pic([28,2],[29,2],[30,2],[31,2])],
  2:['Melodien springer også over en node, fra linje til linje eller mellemrum til mellemrum.',pic([28,2],[30,2],[29,2],[31,2])],
  3:['To ottendedele deles om ét slag, så de går dobbelt så hurtigt.',pic([32,2],[31,1,{pair:1}],[30,1,{pair:-1}],[29,2])],
  4:['En prik gør en node halvanden gang så lang, og en pause er et stille slag.',pic([32,3],[31,1],[30,2],[30,2,{rest:1}])],
  5:['Sorte tangenter: et kryds går op, et b går ned.',pic([31,2],[31,2,{alt:1}],[32,2],[34,2,{alt:-1}])],
  6:['Flere tangenter trykket ned på samme tid.',[...pic([28,2],[30,2]),...[28,30,32].map(d=>({h:'R',d,u:4,k:2}))]]
};
const inRow=(ns,len=1)=>ns.map((n,i)=>({t:i*len,m:[midiN(n)],len,k:i}));
const HEAR='▶ Hør det';
const plays=new Map(); // button -> what it plays
function hear(steps,text=HEAR,bpm){const id='h'+plays.size;plays.set(id,[steps,bpm]);return `<button type="button" class="hear" data-hear="${id}">${text}</button>`}
const fig=(inside,cap='')=>`<figure class="demo music">${inside}${cap?`<figcaption>${cap}</figcaption>`:''}</figure>`;
const pills=(name,list,now)=>`<div class="pick" role="group" aria-label="${{level:'Niveau',gap:'Interval',kind:'Slags',base:'Grundtone',hand:'Hænder',way:'Retning',root:'Grundtone',type:'Type'}[name]}">${list.map(([v,t])=>`<button type="button" data-pick="${name}" data-v="${v}" aria-pressed="${v==now}">${t}</button>`).join('')}</div>`;

/* The scales. Fingers for one octave up, the usual ones taught; the way down is the same backwards. */
const F1='12312345', F2='54321321';
const MAJ={C:[F1,F2],'D♭':['23123412','32143213'],D:[F1,F2],'E♭':['31234123','32143213'],E:[F1,F2],F:['12341234',F2],'F♯':['23412312','43213214'],G:[F1,F2],'A♭':['34123123','32143213'],A:[F1,F2],'B♭':['21231234','32143213'],B:[F1,'43214321']};
const MIN={C:[F1,F2],'C♯':['34123123','32143213'],D:[F1,F2],'E♭':['31234123','21432132'],E:[F1,F2],F:['12341234',F2],'F♯':['34123123','43213214'],G:[F1,F2],'G♯':['34123123','32143213'],A:[F1,F2],'B♭':['21231234','21321432'],B:[F1,'43214321']};
const MIN1={...MIN,'G♯':['34123123','32132143']}; // without the raised 7th note
const SCALES={
  major:{name:'Dur',tab:MAJ,half:[0,2,4,5,7,9,11,12],steps:'hel, hel, halv, hel, hel, hel, halv',about:'Lys og rolig. Det er den skala, alle de andre bliver sammenlignet med.'},
  minor:{name:'Naturlig mol',tab:MIN1,half:[0,2,3,5,7,8,10,12],steps:'hel, halv, hel, hel, halv, hel, hel',about:'Mørkere end dur, fordi 3., 6. og 7. tone ligger et halvt tonetrin lavere.'},
  harmonic:{name:'Harmonisk mol',tab:MIN,half:[0,2,3,5,7,8,11,12],steps:'hel, halv, hel, hel, halv, halvanden, halv',about:'Naturlig mol, hvor 7. tone er hævet et halvt tonetrin, så den trækker mere mod grundtonen. Lyt efter det store trin nær toppen.'},
  chromatic:{name:'Kromatisk',half:[...Array(13)].map((_,i)=>i),steps:'halve trin hele vejen',about:'Alle tangenter i rækkefølge, sorte og hvide. 3. finger tager de sorte tangenter og tommelfingeren de fleste af de hvide.'}
};
const KEYOF={major:{C:'C',G:'G',F:'F',D:'D','B♭':'Bb'},minor:{A:'Am',E:'Em',D:'Dm'}};
const scaleNow={type:'major',root:'C'};
function scaleOf(type,root,h){
  const L=N.indexOf(root[0]), t={d:h=='R'?28+L:(L>=3?14:21)+L,alt:at(root).alt};
  if(type=='chromatic'){const d0=h=='R'?28:21, ds=[0,0,1,1,2,3,3,4,4,5,5,6,7], f=h=='R'?'1313123131312':'1313213131321';return ds.map((d,i)=>({h,d:d0+d,alt:[1,3,6,8,10].includes(i)?1:0,u:2,k:i,f:f[i]}))}
  const s=SCALES[type], f=s.tab[root][h=='R'?0:1];
  return s.half.map((x,i)=>({h,...up(t,i,x),u:2,k:i,f:f[i]}));
}
// Where the hand moves along: the thumb goes under, or a finger goes over it.
function crossing(ns){
  const out=[];
  ns.slice(1).forEach((n,i)=>{const p=ns[i];
    if(n.h=='R'&&n.f=='1')out.push(`efter finger ${p.f} på ${nm(p)} går tommelfingeren under til ${nm(n)}`);
    if(n.h=='L'&&p.f=='1')out.push(`efter tommelfingeren på ${nm(p)} går finger ${n.f} over til ${nm(n)}`)});
  return out.join(', og ');
}
function scaleName(type,root){const s=SCALES[type];const full=type=='chromatic'?'Kromatisk skala fra C':`${root}${{major:'-dur',minor:'-mol, naturlig',harmonic:'-mol, harmonisk'}[type]}`;return full}
let follow1=null; // playing along with the scale: how many notes are right so far
function scaleView(){
  const {type}=scaleNow, s=SCALES[type];if(s.tab&&!s.tab[scaleNow.root])scaleNow.root={'D♭':'C♯','A♭':'G♯'}[scaleNow.root]||{'C♯':'D♭','G♯':'A♭'}[scaleNow.root]||'C';
  const root=type=='chromatic'?'C':scaleNow.root, R=scaleOf(type,root,'R'), L=scaleOf(type,root,'L');follow1={n:0,want:R.map(midiN)};
  const full=scaleName(type,root), k=(KEYOF[type]||{})[root];
  const keys=ns=>{const a=midiN(ns[0]), b=midiN(ns[ns.length-1]), m={};ns.forEach(n=>m[midiN(n)]={t:n.f});let lo=a, hi=b;while(!SEMI.includes(lo%12)||lo==a&&SEMI.includes(a%12)&&0)lo--;while(!SEMI.includes(hi%12))hi++;return board(lo,hi,m,true)};
  const line=[...R,...R.slice(0,-1).reverse()], both=line.map((n,i)=>({t:i*.5+(i>=R.length?0:0),m:[midiN(n)],len:.5,k:n.k}));
  const lh=[...L,...L.slice(0,-1).reverse()].map((n,i)=>({t:i*.5,m:[midiN(n)],len:.5,k:n.k}));
  return `${pills('type',Object.entries(SCALES).map(([v,x])=>[v,x.name]),type)}${s.tab?pills('root',Object.keys(s.tab).map(r=>[r,r]),root):''}
  <h3 class="big">${full}</h3><p>${s.about}</p>
  ${fig(sheet([...R.map(n=>({...n,t:nm(n)})),...L],{hands:['R','L'],gap:type=='chromatic'?44:62}),'De blå tal er fingre, 1 er tommelfingeren. Øverst er højre hånd, nederst venstre.')}
  <div class="row">${hear(both,'▶ Højre hånd',92)}${hear(lh,'▶ Venstre hånd',92)}<button type="button" class="hear" data-drill="${type}">Øv denne skala</button>${k?`<button type="button" class="hear" data-scale="${k}">Øv stykker i ${full}</button>`:''}</div>
  <div class="two">${fig(keys(R),'Højre hånd')}${fig(keys(L),'Venstre hånd')}</div>
  <dl><dt>Toner</dt><dd>${R.map(nm).join(' ')}</dd>${R.some(n=>n.alt>1)?'<dt>Tegnet x</dt><dd>Et dobbeltkryds: to halve tonetrin op, så F med dobbeltkryds er G-tangenten. 7. tone er allerede F♯, og den bliver hævet en gang til.</dd>':''}<dt>Tonetrin</dt><dd>${s.steps}</dd>${type=='chromatic'?'':`<dt>Højre hånd</dt><dd>På vej op: ${crossing(R)}.</dd><dt>Venstre hånd</dt><dd>På vej op: ${crossing(L)}.</dd>`}</dl>
  <p id="along" aria-live="polite">Nu er det dig: Spil skalaen opad fra ${nm(R[0])} på dit klaver. Hver rigtig node bliver grøn.</p>`;
}
function alongScale(m){
  if(!follow1||!$('along'))return;const w=follow1.want, box=$('tbody');
  if(follow1.n>=w.length||(m%12==w[0]%12&&follow1.n!=w.length-1&&m%12!=w[follow1.n]%12)){follow1.n=0;box.querySelectorAll('.tn.hit').forEach(e=>e.classList.remove('hit'))}
  const ok=m%12==w[follow1.n]%12, name=()=>nm(scaleOf(scaleNow.type,scaleNow.type=='chromatic'?'C':scaleNow.root,'R')[follow1.n]);
  if(ok){box.querySelectorAll(`.tn[data-k="${follow1.n}"]`).forEach(e=>e.classList.add('hit'));follow1.n++}
  $('along').textContent=follow1.n==w.length?'Det var hele skalaen. Godt spillet! Spil den første node for at begynde forfra.':ok?`Godt. Den næste er ${name()}.`:`Ikke den. Den næste er ${name()}.`;
  return ok;
}

/* ---------- Scales: up and down, with fingers ----------
   sc.places holds the notes to press at each place, one or two (both hands). Nothing here is counted in Progress. */
const TWIN={'D♭':'C♯','C♯':'D♭','A♭':'G♯','G♯':'A♭'};
let sc=null, click=null;
const SPEEDS=[];for(let v=40;v<=600;v+=v<160?4:v<300?10:20)SPEEDS.push(v);
const speedAt=v=>{const i=SPEEDS.findIndex(x=>x>=v);return i<0?SPEEDS.length-1:i}, perClick=v=>v>320?4:v>160?2:1;
const speedText=v=>perClick(v)>1&&innerWidth>700?`${v} noder/min, ${perClick(v)} pr. slag`:`${v} noder/min`;
function clickStop(){if(click){clearTimeout(click.timer);click=null;const b=$('scbox').querySelector('[data-do=click]');if(b)b.setAttribute('aria-pressed','false')}}
function clickStart(){
  audio();demoStop();click={at:now()+.15,key:now()};
  const go=()=>{if(now()-click.key>90)return clickStop();tick(false,click.at-now());{const v=+$('scspd').value;click.at+=60/v*perClick(v)}click.timer=setTimeout(go,Math.max(0,(click.at-now()-.06)*1000))};go();
}
function nextKeys(ns){
  for(const b of document.querySelectorAll('#keys [data-f]')){b.removeAttribute('data-f');b.classList.remove('from')}
  if($('scnext').checked)for(const n of ns){const b=key(midiN(n));if(b){b.dataset.f=n.f;b.classList.add('from')}}
}
function scalePage(){
  clickStop();demoStop();
  const type=$('sctype').value in SCALES?$('sctype').value:'major', s=SCALES[type], hand=$('schand').value, hands=hand=='B'?['R','L']:[hand];
  let root=$('scroot').value;if(s.tab&&!s.tab[root])root=s.tab[TWIN[root]]?TWIN[root]:'C';if(type!='chromatic')$('scroot').value=root;$('sctype').value=type;if(type=='chromatic')root='C';
  const way=['up','down'].includes($('scway').value)?$('scway').value:'both';
  const ways=hands.map(h=>{const up=scaleOf(type,root,h);return (way=='up'?up:way=='down'?up.reverse():[...up,...up.slice(0,-1).reverse()]).map((n,k)=>({...n,k}))}), len=ways[0].length, top=way=='both'?(len-1)/2:way=='up'?len-1:0;
  sc={type,root,hands,way,top,laps:0,gaps:[],misses:0,places:ways[0].map((_,k)=>ways.map(w=>w[k]))};
  for(const o of $('scroot').options)o.hidden=o.disabled=!!s.tab&&!s.tab[o.value];
  $('scroot').disabled=!s.tab;
  const act=(id,text,on)=>`<button type="button" class="hear" data-do="${id}"${on==null?'':` aria-pressed="${on}"`}>${text}</button>`, plug=$('plug');
  $('scbox').innerHTML=`<div class="row"><h2>${scaleName(type,root)}</h2>${act('hear','▶ Hør det')}${act('click','Metronom',false)}${$('scloop').checked?act('stop','Stop'):''}<label>Fart <input type="range" id="scbpm" min="0" max="${SPEEDS.length-1}" value="${speedAt(+$('scspd').value)}" aria-valuetext="${$('scspd').value}"><output id="scout">${speedText(+$('scspd').value)}</output></label></div>
  <p id="scmsg" class="msg" aria-live="polite"></p><div id="scadv" class="next" hidden><p></p><button type="button" data-do="next"></button></div>
  <figure class="demo music"></figure>`;
  $('scbox').querySelector('.row').prepend(plug);rows();
  scaleMusic(0);scaleAgain();fit();scaleMusic();
}
// The music of the scale in n rows. On a narrow screen the way down gets a line of its own, so the notes stay big enough to read.
function scaleRows(n){
  const len=sc.places.length, chrom=sc.type=='chromatic', half=sc.way=='both'?sc.top+1:0, parts=[];
  const cut=(a,b,m)=>{const q=Math.ceil((b-a)/m);for(let i=a;i<b;i+=q)parts.push([i,Math.min(b,i+q)])};
  if(half&&n%2==0){cut(0,half,n/2);cut(half,len,n/2)}else cut(0,len,n);
  const most=Math.max(...parts.map(([a,b])=>b-a)), box=$('scbox').querySelector('.demo');
  box.style.setProperty('--rows',parts.length);
  box.innerHTML=parts.map(([a,b])=>sheet(sc.places.slice(a,b).flat().map(x=>({...x,k:x.k-a})),{hands:sc.hands,gap:chrom?46:58,places:most}).replace(/data-k="(\d+)"/g,(_,k)=>`data-k="${+k+a}"`)).join('');
  for(const [k,ns] of sc.places.entries())if(k<sc.n)for(const x of ns)box.querySelectorAll(`.tn[data-k="${k}"][data-m="${midiN(x)}"]`).forEach(e=>e.classList.add('hit'));
  sc.row=null;return [...box.querySelectorAll('svg')];
}
function scaleMusic(z=zoom){
  const wide=$('scbox').clientWidth, chrom=sc.type=='chromatic', first=wide<700&&(sc.way=='both'||chrom)?2:1;
  let rows=scaleRows(first);if(!z)return;
  const size=e=>{const v=e.viewBox.baseVal;return [v.width,v.height]}, [w,h]=size(rows[0]), q=rows[0].getBoundingClientRect(), base=Math.min(q.width/w,q.height/h);
  const room=document.querySelector('main').clientHeight-16, one=5.6*10+200, top=Math.max(1,Math.min(room/h,wide/one)/base);sc.most=top;
  if(z!=1){
    const to=base*Math.min(z,top);
    for(const n of [first,2,3,4,5,6,8].filter((n,i)=>!i||n>first)){if(n!=first)rows=scaleRows(n);if(size(rows[0])[0]*to<=wide+1)break}
    for(const e of rows){const v=size(e);e.style.cssText=`width:${Math.min(wide,v[0]*to)}px!important;max-height:none!important`}
  }
  sized();
}
// From the first note again
function scaleAgain(){
  Object.assign(sc,{n:0,got:new Set(),bad:new Set(),wrong:0,at:[],apart:[]});
  $('scbox').querySelectorAll('.tn').forEach(e=>e.classList.remove('hit','slip'));$('scadv').hidden=true;nextKeys(sc.places[0]);document.querySelector('main').scrollTop=0;
  const f=sc.places[0];tell('scmsg',(f.length>1?`Begynd på ${nm(f[0])} med begge hænder: højre finger ${f[0].f}, venstre finger ${f[1].f}.`:`Begynd på ${nm(f[0])} med finger ${f[0].f}.`)+(innerWidth<700||innerHeight<560?'':' De blå tal er fingre, 1 er tommelfingeren.'));
}
// Does the hand move over or under the thumb to reach place k?
function thumbs(n,k){
  const was=sc.places[k-1].find(x=>x.h==n.h), up=k<=sc.top, under=(n.h=='R')==up;
  if(under)return n.f=='1'?(sc.hands.length<2?'Før tommelfingeren ind under.':n.h=='R'?'Før højre tommelfinger ind under.':'Før venstre tommelfinger ind under.'):'';
  return was.f=='1'?(sc.hands.length<2?`Før finger ${n.f} over tommelfingeren.`:n.h=='R'?`Før højre finger ${n.f} over tommelfingeren.`:`Før venstre finger ${n.f} over tommelfingeren.`):'';
}
function pressScale(m){
  demoStop();if(click)click.key=now();
  if(sc.n>=sc.places.length)scaleAgain();
  const here=sc.places[sc.n], hit=here.find(x=>midiN(x)==m);
  if(!hit&&sc.n&&sc.places[0].some(x=>midiN(x)==m)){scaleAgain();return pressScale(m)}
  flash(m,!!hit);
  const mark=(x,c)=>$('scbox').querySelectorAll(`.tn[data-k="${x.k}"][data-m="${midiN(x)}"]`).forEach(e=>e.classList.add(c));
  if(!hit){
    if(here.some(x=>sc.got.has(m)))return;
    sc.wrong++;sc.bad.add(sc.n);const near=here.find(x=>midiN(x)%12==m%12);
    here.filter(x=>!sc.got.has(midiN(x))).forEach(x=>mark(x,'slip'));
    return tell('scmsg',near?`${nm(near)} er rigtig, men spil den ${m>midiN(near)?'dybere':'højere'}`:`Ikke ${keyName(m)}. Spil ${nm(here[0])}.`,'no');
  }
  if(!sc.got.size)sc.t0=now();
  sc.got.add(m);mark(hit,'hit');
  if(sc.got.size<here.length)return;
  sc.at.push(sc.t0);sc.apart.push(now()-sc.t0);sc.got=new Set();sc.n++;
  if(sc.n==sc.places.length)return $('scloop').checked?scaleLap():scaleDone();
  scaleNext();
}
// Keep the row with the next note in view
function scaleSeen(){const row=$('scbox').querySelector(`.tn[data-k="${sc.n}"]`)?.closest('svg');if((sc.n||sc.laps)&&row&&(row!=sc.row||sc.n==1))row.scrollIntoView({block:'nearest',behavior:'smooth'});sc.row=row}
// What to play now, after a word on how the last round went
function scaleNext(note=''){
  const to=sc.places[sc.n];nextKeys(to);
  const first=to.length>1?`Næste: ${nm(to[0])}, højre finger ${to[0].f}, venstre finger ${to[1].f}.`:`Næste: ${nm(to[0])}, finger ${to[0].f}.`;
  scaleSeen();
  tell('scmsg',[note,sc.way=='both'&&sc.n==sc.top+1?'Nu ned igen.':'',first,...(sc.n?to.map(x=>thumbs(x,sc.n)):[])].filter(Boolean).join(' '));
}
const midGap=a=>[...a].sort((x,y)=>x-y)[a.length>>1];
/* Endless: the scale goes round and round. Up and down turns on the first note without playing it twice. */
function scaleLap(){
  const gaps=sc.at.slice(1).map((t,i)=>t-sc.at[i]), last=sc.at[sc.at.length-1], wrong=sc.wrong, turns=sc.way=='both', box=$('scbox');
  sc.laps++;sc.gaps.push(...gaps);sc.misses+=wrong;
  Object.assign(sc,{n:turns?1:0,got:new Set(),bad:new Set(),wrong:0,at:turns?[last]:[],apart:[]});
  box.querySelectorAll('.tn').forEach(e=>{e.classList.remove('slip');if(!(turns&&e.dataset.k==0))e.classList.remove('hit')});
  sc.row=null;
  scaleNext(`Runde ${sc.laps}: ${wrong?`${plural(wrong,'wrong '+'key')}.`:'alt rigtigt.'} Cirka ${Math.round(60/midGap(gaps))} noder i minuttet.`);
}
// Endless switched off: the whole run in one line
function scaleStop(){
  const {laps,gaps,misses:wrong}=sc;if(!laps)return scaleAgain();
  scaleAgain();Object.assign(sc,{laps:0,gaps:[],misses:0});
  tell('scmsg',`Runder: ${laps}. Forkerte tangenter: ${wrong}. Cirka ${Math.round(60/midGap(gaps))} noder i minuttet.`,wrong?'':'yes');
}
// How it went: wrong keys, how even it was, and where the hand hesitated
function scaleDone(){
  nextKeys([]);
  const gaps=sc.at.slice(1).map((t,i)=>t-sc.at[i]), mid=[...gaps].sort((a,b)=>a-b)[gaps.length>>1], pace=Math.round(60/mid), even=gaps.reduce((a,g)=>a+Math.abs(g-mid),0)/gaps.length/mid;
  const stop=gaps.map((g,i)=>[g,i+1]).filter(([g])=>g>mid*1.6&&g-mid>.2).sort((a,b)=>b[0]-a[0]).slice(0,2).map(([,k])=>k<=sc.top?`${nm(sc.places[k][0])} på vej op`:`${nm(sc.places[k][0])} på vej ned`);
  const clean=!sc.wrong, smooth=even<.18&&!stop.length, late=sc.hands.length>1&&sc.apart.filter(x=>x>Math.min(.09,Math.max(.03,mid*.4))).length>sc.places.length/3;
  tell('scmsg',[clean?'Alle noder rigtige!':`${plural(sc.wrong,'wrong '+'key')}.`,`Cirka ${pace} noder i minuttet.`,stop.length?`Du ventede før ${stop.join(' og før ')}.`:smooth?'Flot og jævnt.':'Prøv at gøre alle noder lige lange.',late?'Hænderne ramte ikke helt samtidig.':''].filter(Boolean).join(' '),clean?'yes':'');
  const spd=+$('scspd').value, say=(text,label,f)=>{$('scadv').hidden=false;$('scadv').firstElementChild.textContent=text;$('scadv').lastElementChild.textContent=label;sc.next=f};
  const set=(id,v)=>()=>{$(id).value=v;save();scalePage()};
  const once=()=>say(perClick(spd)>1?`En gang til, ${perClick(spd)} noder for hvert slag på metronomen.`:click?'En gang til, én node for hvert slag.':'En gang til, én node for hvert slag på metronomen.',click?'Spil igen':'Start metronomen',()=>{scaleAgain();if(!click){clickStart();clickLit()}});
  // The next speed follows how fast it was really played, also when the slider stands much higher.
  const base=pace<spd*.92?pace:Math.max(spd,pace), to=SPEEDS.find(v=>v>base);
  if(sc.wrong>3||stop.length)say('Tag det langsomt, og læg mærke til stedet, hvor hånden flytter sig.','Spil igen',scaleAgain);
  else if(clean&&smooth&&late)say('En gang til i samme fart. Lyt efter, om begge hænder lander sammen.','Spil igen',scaleAgain);
  else if(!clean||!smooth)once();
  else if(sc.hands.length<2&&sc.hands[0]=='R')say('Nu venstre hånd.','Venstre hånd',set('schand','L'));
  else if(sc.hands.length<2)say('Nu begge hænder sammen.','Begge hænder',set('schand','B'));
  else if(to==spd)once();
  else if(!to){const ks=Object.keys((SCALES[sc.type].tab||MAJ)), root=sc.type=='chromatic'?'C':ks[(ks.indexOf(sc.root)+1)%ks.length];say('Godt spillet, og i højeste fart! Nu en anden skala.',scaleName(sc.type=='chromatic'?'major':sc.type,root),()=>{if(sc.type=='chromatic')$('sctype').value='major';set('scroot',root)()})}
  else say('Godt spillet! Nu lidt hurtigere.',`Sæt til ${to} noder/min`,set('scspd',to));
}
const clickLit=()=>{const b=$('scbox').querySelector('[data-do=click]');if(b)b.setAttribute('aria-pressed',String(!!click))};
$('scbox').addEventListener('click',e=>{
  const b=e.target.closest('[data-do]');
  if(!b)return;
  if(b.dataset.do=='next')return sc.next();
  if(b.dataset.do=='click'){if(click)clickStop();else clickStart();return clickLit()}
  if(b.dataset.do=='stop'){demoStop();return scaleStop()}
  const on=!!click;clickStop();nextKeys([]);
  demoPlay($('scbox'),b,sc.places.map((ns,k)=>({t:k,m:ns.map(midiN),len:1,k,...(on&&k%perClick(+$('scspd').value)==0?{click:0}:{})})),+$('scspd').value);if(!demo)nextKeys(sc.places[sc.n]||[]);
});
for(const i of ['sctype','scroot','schand','scway'])$(i).addEventListener('change',()=>{save();scalePage()});
$('scloop').addEventListener('change',()=>{save();if($('scloop').checked||!sc.laps)return scalePage();const note=(scaleStop(),$('scmsg').textContent), c=$('scmsg').className;scalePage();$('scmsg').textContent=note;$('scmsg').className=c});
$('scnext').addEventListener('change',()=>{save();nextKeys(sc.places[sc.n]||[])});
$('scbox').addEventListener('input',e=>{
  if(e.target.id=='scbpm'){const v=SPEEDS[e.target.value];$('scspd').value=v;e.target.setAttribute('aria-valuetext',v);$('scout').textContent=speedText(v);save()}
});

/* Keys around the circle of fifths: name, minor, number of signs (above 0 sharps, below 0 flats) */
const RING=[['C','A',0],['G','E',1],['D','B',2],['A','F♯',3],['E','C♯',4],['B','G♯',5],['F♯','D♯',6],['D♭','B♭',-5],['A♭','F',-4],['E♭','C',-3],['B♭','G',-2],['F','D',-1]];
let ringNow=1;
function ringView(){
  const [maj,min,n]=RING[ringNow], P0=(r,i)=>{const a=(i*30-90)*Math.PI/180;return [170+r*Math.cos(a),170+r*Math.sin(a)]}, seg=(r1,r2,i)=>{const a=P0(r2,i-.5),b=P0(r2,i+.5),c=P0(r1,i+.5),d=P0(r1,i-.5);return `M${a}A${r2} ${r2} 0 0 1 ${b}L${c}A${r1} ${r1} 0 0 0 ${d}Z`};
  const names=n>0?'FCGDAEB'.slice(0,n):'BEADGCF'.slice(0,-n), list=[...names].map(x=>x+(n>0?'♯':'♭'));
  const svg=`<svg viewBox="0 0 340 340" style="max-width:340px" role="group" aria-label="Kvintcirklen">${RING.map(([a,b,c],i)=>{const p=P0(134,i),q=P0(84,i);return `<g class="ring" data-ring="${i}" role="button" tabindex="0" aria-pressed="${i==ringNow}" aria-label="${a}‑dur"><path d="${seg(108,164,i)}"/><path d="${seg(62,106,i)}"/><text x="${p[0]}" y="${p[1]+7}" style="font-size:21px">${a}</text><text x="${q[0]}" y="${q[1]+5}" style="font-size:14px;font-weight:400">${b}m</text></g>`}).join('')}<text x="170" y="166" style="font-size:15px">${n?Math.abs(n)+' '+(n>0?'kryds':Math.abs(n)>1?'b\'er':'b'):'Ingen fortegn'}</text><text x="170" y="186" style="font-size:13px;font-weight:400">${list.join(' ')||'kun hvide tangenter'}</text></svg>`;
  const sc=scaleOf('major',maj,'R').map(x=>({...x,f:null,t:nm(x)}));
  return `<div class="two">${fig(svg,'Tryk på en toneart i cirklen.')}<div><h3 class="big">${maj}‑dur og ${min}‑mol</h3><p>${n?`${list.length>1?'Disse toner ændres':'Én tone ændres'}: <b>${list.join(', ')}</b>.`:'Ingen kryds og ingen b\'er.'} De to tonearter har de samme faste fortegn. ${min}‑mol begynder på 6. tone i ${maj}‑dur.</p>
  ${fig(sheet(sc,{sign:n?{n:Math.abs(n),sharp:n>0}:null,gap:42}))}${hear(inRow(sc,.5),HEAR,92)}</div></div>`;
}
const GAPS=[['Lille sekund',1,1,'To tangenter lige ved siden af hinanden. Spændt.'],['Stor sekund',1,2,'Trinnet mellem de fleste toner i en skala.'],['Lille terts',2,3,'Den triste nederst i en molakkord.'],['Stor terts',2,4,'Den glade nederst i en durakkord.'],['Ren kvart',3,5,'Åben og stærk.'],['Tritonus',3,6,'Præcis en halv oktav. Urolig.'],['Ren kvint',4,7,'Hul og solid. Rammen i de fleste akkorder.'],['Lille sekst',5,8,'Længselsfuld.'],['Stor sekst',5,9,'Varm og åben.'],['Lille septim',6,10,'Bluesagtig, vil gerne videre.'],['Stor septim',6,11,'Et halvt tonetrin fra oktaven.'],['Oktav',7,12,'Det samme nodenavn igen, bare lysere.']];
let gapNow=6;
function gapView(){
  const [name,st,half,feel]=GAPS[gapNow], a=at('C'), b=up(a,st,half), A={h:'R',...a,u:2,k:0,t:'C'}, B={h:'R',...b,u:2,k:1,t:nm(b)};
  return `${pills('gap',GAPS.map((g,i)=>[i,g[0]]),gapNow)}<h3 class="big">${name}: ${half}${half==1?' halvt tonetrin':' halve tonetrin'}</h3><p>${feel}</p>
  <div class="two">${fig(sheet([A,B,{...A,k:2,u:4,t:''},{...B,k:2,u:4,t:'sammen'}],{gap:70}))}${fig(board(60,72,{60:{t:'C'},[midiN(b)]:{t:nm(b)}}))}</div>${hear([{t:0,m:[60],k:0},{t:1,m:[midiN(b)],k:1},{t:2,m:[60,midiN(b)],len:2,k:2}])}`;
}
const CHORDS={major:{name:'Dur',half:[4,7],roots:['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B'],sign:'',say:'4 halve tonetrin og så 3. Lyder lyst.'},minor:{name:'Mol',half:[3,7],roots:['C','C♯','D','E♭','E','F','F♯','G','G♯','A','B♭','B'],sign:'m',say:'3 halve tonetrin og så 4. Lyder mørkere.'},dim:{name:'Formindsket',half:[3,6],roots:['C','C♯','D','D♯','E','F','F♯','G','G♯','A','B♭','B'],sign:'dim',say:'3 halve tonetrin og så 3 igen. Lyder spændt og vil videre.'}};
const chordNow={kind:'major',base:'C'};
function chordView(){
  const c=CHORDS[chordNow.kind];if(!c.roots.includes(chordNow.base))chordNow.base=c.roots[[['C'],['C♯','D♭'],['D'],['D♯','E♭'],['E'],['F'],['F♯'],['G'],['G♯','A♭'],['A'],['B♭'],['B']].findIndex(x=>x.includes(chordNow.base))];
  const r=at(chordNow.base), ns=[r,up(r,2,c.half[0]),up(r,4,c.half[1])], ms=ns.map(midiN), hi=Math.max(72,ms[2]+(SEMI.includes(ms[2]%12)?0:1));
  return `${pills('kind',Object.entries(CHORDS).map(([v,x])=>[v,x.name]),chordNow.kind)}${pills('base',c.roots.map(x=>[x,x]),chordNow.base)}<h3 class="big">${chordNow.base}${c.sign}: ${ns.map(nm).join(', ')}</h3><p>${c.say}</p>
  <div class="two">${fig(sheet([...ns.map((n,i)=>({h:'R',...n,u:2,k:i,t:nm(n)})),...ns.map(n=>({h:'R',...n,u:4,k:3}))],{gap:52}))}${fig(board(60,hi,Object.fromEntries(ms.map((m,i)=>[m,{t:'135'[i]}]))),'Højre hånd bruger finger 1, 3 og 5. Venstre hånd bruger 5, 3 og 1.')}</div>${hear([...ms.map((m,i)=>({t:i*.75,m:[m],len:.75,k:i})),{t:2.25,m:ms,len:3,k:3}])}`;
}
const LENS=[['Helnode',8,4],['Halvnode',4,2],['Fjerdedelsnode',2,1],['Ottendedelsnode',1,.5]];
function lensView(){
  return LENS.map(([name,u,b])=>{const n=4/b, it=[...Array(n)].map((_,i)=>({h:'R',d:32,u,k:i*(8/n),pair:u==1?(i%2?-1:1):0}));
    return `<div class="len"><div><b>${name}</b><span>${b==.5?'et halvt slag':b==1?'1 slag':b+' slag'}</span></div>${fig(sheet(it,{places:8,gap:38,time:4}))}${hear([...[0,1,2,3].map(t=>({t,click:t?0:1})),...it.map((x,i)=>({t:i*b,m:[67],len:b*.95,k:x.k}))])}</div>`}).join('');
}
const beats=(per,bars)=>{const it=[...Array(per*bars)].map((_,i)=>({h:'R',d:i%per?32:28,u:2,k:i,t:i%per+1}));return fig(sheet(it,{time:per,gap:44,bars:[...Array(bars-1)].map((_,i)=>per*(i+1))}))+hear(it.map((x,i)=>({t:i,m:[midiD(x.d)],len:.9,k:i,click:i%per?0:1})),HEAR,per==3?126:100)};
const wh=(a,b,o={})=>span(a,b).map((d,i)=>({h:'R',d,u:2,k:i,...o}));
/* ---------- The signs met in beginner books, level 1 to 3 ---------- */
// The same notes as steps to play: each starts when the one before has had its time. long: how much of its time it sounds.
const timed=(it,{long=.98,v,t0=0}={})=>{let t=t0;return it.map(x=>{const s={t,len:x.u/2*(x.long||long),k:x.k,v:x.v||v,m:x.rest?null:[midiN(x)]};t+=x.u/2;return s}).filter(s=>s.m)};
const order=(it,ks,o)=>timed(ks.map(k=>it.find(x=>x.k==k)),o);
const clicks=(n,per=4,by=1)=>[...Array(n)].map((_,i)=>({t:i*by,click:i%per?0:1}));
const five=(o={})=>[28,29,30,31,32].map((d,k)=>({h:'R',d,u:2,k,...o}));
const word=(x,y,s,big)=>`<text x="${x}" y="${y}" style="font:italic 600 ${big||17}px Georgia,serif;text-anchor:start">${s}</text>`;
const wedge=(x1,x2,y,more)=>`<path d="M${more?x2:x1} ${y-6}L${more?x1:x2} ${y}L${more?x2:x1} ${y+6}" fill="none" stroke="currentColor" stroke-width="1.6"/>`;
const line=(d,w=1.6)=>`<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}"/>`;
const arc=(x1,x2,y,c=12)=>`<path d="M${x1} ${y}Q${(x1+x2)/2} ${y+c} ${x2} ${y}Q${(x1+x2)/2} ${y+c*1.4} ${x1} ${y}Z" fill="currentColor"/>`;
const volta=(x1,x2,y,s,open)=>line(`M${x1} ${y+16}V${y}H${x2}${open?'':`V${y+16}`}`)+`<text x="${x1+6}" y="${y+15}" style="font-size:14px;text-anchor:start">${s}</text>`;
// A repeat sign that ends at x (or starts there, when back is false).
const again2=(x,b,S,back=true)=>{const q=back?-1:1;return `<path d="M${x+q*2} ${b-4*S}V${b}" stroke="currentColor" stroke-width="5"/>`+line(`M${x+q*8} ${b-4*S}V${b}`)+[1.5,2.5].map(l=>`<circle cx="${x+q*14}" cy="${b-l*S}" r="2.3" fill="currentColor"/>`).join('')};
const LOUD=[['pp','pianissimo','meget svagt',.25],['p','piano','svagt',.4],['mp','mezzo piano','ret svagt',.58],['mf','mezzo forte','ret kraftigt',.78],['f','forte','kraftigt',1],['ff','fortissimo','meget kraftigt',1.3]];
const PACES=[['Largo','meget langsomt og bredt',50],['Adagio','langsomt og roligt',70],['Andante','gående',90],['Moderato','moderat',112],['Allegro','hurtigt og livligt',138],['Presto','meget hurtigt',180]];
const rows3=(list)=>list.map(([a,b,c])=>`<div class="len"><div><b>${a}</b></div><div>${b}</div>${c}</div>`).join('');
const face=(d,x=0,y=0,S=10)=>{const S2=S;return glyph(G[d],x,y,S2)};
// Every sign in the list: [level, its lesson, name, what it means, the drawing inside a box of 90 by 60]
const SYMS=[
  [1,'loud','Styrkegrader: p, mp, mf, f','Hvor kraftigt du skal spille, fra svagt til kraftigt.',()=>face('p',16,36,13)+face('f',52,36,13)],
  [1,'loud','Crescendo','Gradvis kraftigere.',()=>wedge(14,76,30,true)],
  [1,'loud','Diminuendo','Gradvis svagere. Kaldes også decrescendo.',()=>wedge(14,76,30,false)],
  [1,'touch','Staccato','En prik over eller under: kort.',()=>noteSvg({h:'R',d:31,u:2},39,48,10)+`<circle cx="45" cy="56" r="2.3" fill="currentColor"/>`],
  [1,'touch','Legatobue','Forskellige toner, spillet sammenhængende.',()=>face('black',18,32)+face('black',60,24)+arc(24,66,38,10)],
  [1,'touch','Accent','Spil denne node kraftigere end de andre.',()=>face('acc',28,34,24)],
  [1,'touch','Tenuto','Hold noden i hele dens længde, med lidt vægt.',()=>line('M30 30H60',4)],
  [1,'rests','Bindebue','Samme node to gange: Tryk én gang, og hold.',()=>face('black',18,28)+face('black',60,28)+arc(24,66,36,10)],
  [1,'rests','Fjerdedelspause','Ét slags stilhed.',()=>face('rest',38,30,13)],
  [1,'rests','Halvnodepause','To slags stilhed. Ligger oven på linjen.',()=>line('M18 32H72')+face('rest2',36,32,14)],
  [1,'rests','Helnodepause','En hel takts stilhed. Hænger under linjen.',()=>line('M18 26H72')+face('rest1',36,26,14)],
  [1,'repeat','Gentagelsestegn','Gå tilbage, og spil det én gang til.',()=>[0,1,2,3,4].map(i=>line(`M20 ${12+i*9}H62`,1)).join('')+again2(62,48,9)],
  [1,'repeat','Da capo al Fine','Tilbage til begyndelsen, og stop ved Fine.',()=>word(10,36,'D.C. al Fine',13)],
  [2,'speed','Fermat','Hold noden længere, end der står.',()=>face('ferm',27,38,15)],
  [2,'speed','Ritardando','Gradvis langsommere. A tempo: normalt tempo igen.',()=>word(32,36,'rit.',20)],
  [1,'high','Oktavtegn','Spil en oktav højere, eller dybere, hvis det står under.',()=>word(14,34,'8va',20)+line('M52 29H78V38')],
  [1,'high','Opløsningstegn','Tilbage til den hvide tangent.',()=>face('nat',40,30,16)],
  [2,'pedal','Pedal','Hold den højre pedal nede herfra og hertil.',()=>line('M14 24V36H76V24',2)],
  [1,'upbeat','Optakt','Noder før den første hele takt.',()=>noteSvg({h:'R',d:31,u:2},14,48,10)+line('M40 8V48')+noteSvg({h:'R',d:33,u:2},52,48,10)],
  [2,'rests','Ottendedelspause','Et halvt slags stilhed.',()=>face('rest8',38,30,15)],
  [2,'upbeat','Punkteret fjerdedelsnode','Halvandet slag.',()=>noteSvg({h:'R',d:31,u:3},36,48,10)],
  [2,'repeat','Første og anden slutning','Første gang takten med 1, anden gang den med 2.',()=>volta(10,44,18,'1.')+volta(46,80,18,'2.',true)],
  [2,'speed','Tempoord','Andante, Moderato, Allegro: hvor hurtigt.',()=>word(12,36,'Allegro',19)],
  [2,'speed','Accelerando','Gradvis hurtigere.',()=>word(20,36,'accel.',19)],
  [2,'pedal','Pedalskift','Op og straks ned igen i én bevægelse.',()=>line('M12 24V36H38L45 24L52 36H80',2)],
  [2,'jumps','Segno','Stedet, du springer tilbage til ved D.S.',()=>face('segno',34,42,12)],
  [2,'jumps','Coda','Slutningen, du springer til.',()=>face('coda',28,30,10)],
  [3,'fast','Triol','Tre noder på samme tid som to.',()=>[16,38,60].map(x=>face('black',x,48)+line(`M${x+11} 47V18`)).join('')+line('M26 19H73',5)+`<text x="50" y="12" style="font:italic 600 14px Georgia,serif">3</text>`],
  [3,'fast','Sekstendedelsnoder','Fire på ét slag.',()=>[10,30,50,70].map(x=>face('black',x,50,8)+line(`M${x+9} 49V18`)).join('')+line('M18 19H80',4)+line('M18 26H80',4)],
  [3,'fast','Sekstendedelspause','Et kvart slags stilhed.',()=>face('rest16',38,26,14)],
  [3,'six','6/8','Seks ottendedelsnoder i en takt, som føles som to store slag.',()=>face('six',36,20,11)+face('eight',36,42,11)],
  [3,'six','C-takt','Det samme som 4/4.',()=>face('ctime',34,30,14)],
  [3,'six','Alla breve','2/2: to slag i takten, hver en halvnode.',()=>face('cut',34,30,14)],
  [3,'orn','Forslag','En lille node, der lige når at komme før den store.',()=>grace(26,34)+noteSvg({h:'R',d:31,u:2},46,48,10)],
  [3,'orn','Trille','Skift hurtigt mellem noden og den ovenover.',()=>face('trill',32,40,14)],
  [3,'orn','Mordent','Noden, dens nabo og noden igen, hurtigt.',()=>face('mord',26,32,13)],
  [3,'orn','Dobbeltslag','Spil rundt om noden.',()=>face('turn',33,34,13)],
  [3,'orn','Brudt akkord','Spil akkordens toner én efter én nedefra.',()=>wave(30,10,50)+[48,38,28].map(y=>face('black',44,y)).join('')+line('M55 47V4')],
  [3,'strong','Sforzando','En pludselig, kraftig accent.',()=>face('sfz',22,36,13)],
  [3,'strong','Marcato','Kraftigere end en almindelig accent.',()=>face('marc',34,42,20)],
  [3,'strong','Dobbeltkryds','To halve tonetrin op.',()=>face('dsharp',38,30,16)],
  [3,'pedal','Una corda','Venstre pedal nede: svagere og mere sløret.',()=>word(8,36,'una corda',16)],
  [3,'lead','Becifringer','Bogstaver over melodien: C, Am, G7.',()=>`<text x="45" y="38" style="font-size:24px;font-weight:600">Am</text>`]
];
function grace(x,y,S=6){return face('black',x,y,S)+line(`M${x+6.6} ${y}V${y-21}`,1.3)+line(`M${x+1} ${y-8}L${x+14} ${y-18}`,1.3)}
function wave(x,y1,y2){let d=`M${x} ${y1}`;for(let y=y1,i=0;y<y2;y+=5,i++)d+=`q${i%2?-5:5} 2.5 0 5`;return line(d,2)}
let symLevel=1;
function symView(){
  return `${pills('level',[1,2,3].map(n=>[n,`Niveau ${n}`]),symLevel)}<div class="syms">${SYMS.filter(s=>s[0]==symLevel).map(([,id,name,what,draw])=>`<button type="button" data-next="${id}"><svg viewBox="0 0 90 60" aria-hidden="true">${draw()}</svg><span><b>${name}</b><small>${what}</small></span></button>`).join('')}</div>`;
}
// Chords on the staff one after the other, for the lesson on chord symbols.
const stack=(list,o={})=>list.flatMap((c,k)=>c.map(d=>({h:'R',u:4,k,...(Array.isArray(d)?{d:d[0],alt:d[1]}:{d}),...o})));
const TOPICS={
  keys:['Noder og tangenter','Læs noder','Musik bruger kun syv bogstaver. Lær ét mønster på klaveret, så kan du navngive hver tangent.',()=>`
    <h3>Syv bogstaver, igen og igen</h3><p>De hvide tangenter hedder A, B, C, D, E, F og G. Efter G kommer A igen. Fra ét C til det næste er der en <b>oktav</b>: den samme tone, bare lysere. På dansk hedder tonen B normalt H, og B♭ hedder B. Her bruger vi de engelske navne, B og B♭.</p>
    ${fig(board(48,71,{},true),'Tryk på tangenterne, og lyt.')}
    <h3>Lad de sorte tangenter vise vej</h3><p>De sorte tangenter ligger i grupper på to og tre. C er altid den hvide tangent lige til venstre for en gruppe på to. F ligger altid lige til venstre for en gruppe på tre. Find de to, så er resten naboer.</p>
    ${fig(board(48,71,{48:{t:'C'},53:{t:'F'},60:{t:'C'},65:{t:'F'}}))}`,
    ['Der er syv bogstaver, og så begynder de forfra.','C ligger til venstre for to sorte tangenter, F til venstre for tre.','Til venstre er dybere, til højre er lysere.'],['Øv i Enkeltnoder','single']],
  staff:['Nodelinjer og nøgler','Læs noder','Nodelinjerne er en stige. Hver linje og hvert mellemrum er ét trin, og nøglen fortæller, hvor stigen står.',()=>{const a=wh(28,35).map(x=>({...x,t:nameD(x.d)})), l=[...[28,32].map((d,i)=>({h:'R',d,u:2,k:i+2,t:''})),{h:'L',d:24,u:2,k:1},{h:'L',d:28,u:2,k:0}];return `
    <h3>Ét trin ad gangen</h3><p>Gå fra en linje til mellemrummet over den, så er du på den næste hvide tangent. Gå fra en linje til den næste linje, så springer du én over. Derfor kan du læse på <b>afstand</b> og behøver ikke at navngive hver node.</p>
    ${fig(sheet(a,{gap:54}))}${hear(inRow(a,.75))}
    <h3>To nøgler, ét klaver</h3><p>G‑nøglen er mest til højre hånd og snor sig om linjen for G. F‑nøglen er mest til venstre hånd, og dens to prikker sidder om linjen for F. Midter-C ligger mellem dem på sin egen lille linje.</p>
    ${fig(sheet(l.map(x=>({...x,f:x.h=='L'&&x.d==28?'':null})),{hands:['R','L'],gap:80}),'Midter-C i F‑nøglen, F i F‑nøglen, midter-C i G‑nøglen, G i G‑nøglen.')}${hear([[0,60],[1,53],[2,60],[3,67]].map(([k,m])=>({t:k,m:[m],k})))}
    <h3>Pejlemærker slår remser</h3><p>Med en remse skal du tælle nedefra hver gang. Lær i stedet midter-C, G i G‑nøglen og F i F‑nøglen udenad, og tæl de få trin fra den nærmeste.</p>`},
    ['Linje til mellemrum er et trin, linje til linje er et spring.','G‑nøglen viser G, F‑nøglen viser F.','Læs fra det nærmeste pejlemærke.'],['Øv pejlemærkerne','landmarks']],
  rhythm:['Rytme','Læs noder','Pladsen på nodelinjerne siger, hvilken tangent det er. Nodens form siger, hvor længe den varer.',()=>`
    <h3>Hver er halvt så lang som den før</h3><p>I 4/4 fylder en helnode hele takten. To halvnoder, fire fjerdedelsnoder eller otte ottendedelsnoder fylder lige så meget. Lyt til dem mod slaget.</p>${lensView()}
    <h3>Prikker og pauser</h3><p>En prik efter en node gør den halvanden gang så lang: En halvnode er 2 slag, så en punkteret halvnode er 2 + 1 = 3 slag. En pause er stilhed med en længde. Du tæller den lige så omhyggeligt som en node.</p>
    ${(()=>{const it=[{h:'R',d:32,u:6,k:0,t:'1 2 3'},{h:'R',d:32,u:2,k:3,t:'4'},{h:'R',d:32,u:2,k:4,t:'1'},{h:'R',rest:1,k:5},{h:'R',d:32,u:4,k:6,t:'3 4'}];return fig(sheet(it,{places:8,gap:46,time:4,bars:[4]}))+hear([...[0,1,2,3,4,5,6,7].map(t=>({t,click:t%4?0:1})),{t:0,m:[67],len:2.9,k:0},{t:3,m:[67],len:.9,k:3},{t:4,m:[67],len:.9,k:4},{t:6,m:[67],len:1.9,k:6}])})()}`,
    ['Helnode 4, halvnode 2, fjerdedel 1, ottendedel en halv.','En prik lægger halvdelen af nodens egen længde til.','Bliv ved med at tælle gennem pauserne.'],['Øv kun rytme','rhythm']],
  time:['Taktarter','Læs noder','To tal i begyndelsen fortæller, hvordan du tæller.',()=>`
    <h3>Øverst: hvor mange. Nederst: af hvad.</h3><p>Det øverste tal siger, hvor mange slag der er i hver takt. Det nederste siger, hvilken node der er ét slag: 4 betyder en fjerdedelsnode. Det første slag i hver takt er det stærkeste.</p>
    <h3>4/4 er som at gå</h3>${beats(4,2)}<h3>3/4 er en vals</h3><p>Ét stærkt slag og to lette.</p>${beats(3,3)}`,
    ['Det øverste tal tæller slagene i en takt.','Et 4-tal nederst betyder fjerdedelsnoder.','Læg lidt vægt på slag 1.'],['Spil et stykke i 3/4','waltz']],
  signs:['Kryds og b\'er','Byggesten','Det mindste trin på klaveret er til den allernærmeste tangent, sort eller hvid. Det er et halvt tonetrin.',()=>{const a=[at('F'),at('F♯'),at('G')].map((n,i)=>({h:'R',...n,u:2,k:i,t:nm(n)})), b=[at('B'),at('B♭'),at('A')].map((n,i)=>({h:'R',...n,u:2,k:i,t:nm(n)}));return `
    <h3>Halve og hele tonetrin</h3><p>Fra C til C♯ er der et halvt tonetrin. Fra C til D er der to halve, altså et <b>helt tonetrin</b>. Se godt efter: Der er ingen sort tangent mellem E og F eller mellem B og C, så der er kun et halvt tonetrin mellem dem.</p>
    <h3>Kryds går op, b går ned</h3><p>Et kryds (♯) hæver en node et halvt tonetrin. Et b (♭) sænker den et halvt tonetrin. Et opløsningstegn (♮) sætter den tilbage til den hvide tangent. Tegnet gælder resten af takten.</p>
    <div class="two">${fig(sheet(a,{gap:60}),hear(inRow(a)))}${fig(sheet(b,{gap:60}),hear(inRow(b)))}</div>
    <h3>Én tangent, to navne</h3><p>Den sorte tangent mellem F og G hedder F♯, når du kommer op fra F, og G♭, når du kommer ned fra G. Samme tangent, samme lyd. Musikken vælger det navn, der passer til skalaen. På dansk hedder de også fis og ges.</p>
    ${fig(board(60,71,{61:{n:'C♯'},63:{n:'D♯'},66:{n:'F♯'},68:{n:'G♯'},70:{n:'A♯'}},true),'Med kryds')}${fig(board(60,71,{61:{n:'D♭'},63:{n:'E♭'},66:{n:'G♭'},68:{n:'A♭'},70:{n:'B♭'}},true),'Med b\'er')}`},
    ['Et halvt tonetrin er til den allernærmeste tangent.','♯ op, ♭ ned, ♮ tilbage igen.','Der er ingen sort tangent mellem E og F eller mellem B og C.'],['Spil stykker med kryds og b\'er','signs']],
  scales:['Skalaer','Byggesten','En skala er en stige af toner fra én tone til den samme en oktav højere. Vælg en for at se den, høre den og spille den.',scaleView,
    ['En durskala har halve tonetrin efter 3. og 7. tone.','Hvert bogstav bruges én gang, så navnene kommer altid i rækkefølge.','Lær fingrene langsomt. De er de samme i alle tempoer.']],
  circle:['Tonearter og cirklen','Byggesten','Hvis et stykke bruger tonerne fra G‑dur, står det i tonearten G‑dur. De faste fortegn i begyndelsen af hver linje siger det én gang for alle.',()=>`
    <h3>Kvintcirklen</h3><p>Gå én plads med uret, så begynder du en kvint højere og får ét kryds mere. Gå den anden vej, så får du ét b mere. Tryk dig rundt, og hold øje med nodelinjerne.</p>${ringView()}
    <h3>Læs det hurtigt</h3><p>Med kryds går du et halvt tonetrin op fra det sidste kryds, så har du dur-tonearten. Med b'er er det næstsidste b tonearten. Ét b er F‑dur, den skal du bare huske.</p>`,
    ['De faste fortegn gælder hele stykket.','Kryds kommer i rækkefølgen F C G D A E B, b\'er i den modsatte rækkefølge.','Hver dur-toneart deler faste fortegn med en mol-toneart.'],['Øv i denne toneart','ring']],
  gaps:['Intervaller','Byggesten','Et interval er afstanden mellem to toner. Melodier og akkorder er bygget af dem.',()=>`
    <h3>Tæl først bogstaver, så halve tonetrin</h3><p>Tæl bogstaverne, og tag begge ender med: C til G er C, D, E, F, G, altså fem, så det er en kvint. Antallet af halve tonetrin fortæller, hvilken slags det er, for eksempel stor eller lille.</p>${gapView()}`,
    ['Tæl begge ender med: C til E er en terts.','Lille er et halvt tonetrin mindre end stor.','Kvarter, kvinter og oktaver kaldes rene.']],
  chords:['Akkorder','Byggesten','Spil hver anden tone i en skala, tre i alt, så har du en treklang: den grundlæggende akkord.',()=>`
    <h3>Grundtone, terts og kvint</h3><p>Akkorden er opkaldt efter sin nederste tone, grundtonen. Den midterste tone bestemmer stemningen: Flyt den et halvt tonetrin ned, så bliver en durakkord til mol.</p>${chordView()}
    <h3>Samme toner, ny rækkefølge</h3><p>C, E, G er stadig en C-akkord, hvis du lægger C øverst: E, G, C. Det hedder en <b>omvending</b>. Så slipper hånden for at springe, når akkorderne skifter.</p>
    ${(()=>{const v=[[28,30,32],[30,32,35],[32,35,37]], w=['Grundtonen nederst','Tertsen nederst','Kvinten nederst'];return fig(sheet(v.flatMap((c,k)=>c.map(d=>({h:'R',d,u:4,k}))),{gap:86}),w.slice(0,2).join(', ')+' og '+w[2].toLowerCase().replace(/^./,c=>c.toUpperCase())+'.')+hear(v.map((c,k)=>({t:k*2,m:c.map(midiD),len:2,k})))})()}`,
    ['En treklang er hver anden tone: 1, 3 og 5.','Tertsen gør den til dur eller mol.','Omvendinger er de samme toner i en ny rækkefølge.'],['Spil stykker med akkorder','chords']],

  all:['Alle symboler','Symboler','Tegn, du møder i klaverbøger, sorteret efter det niveau, hvor de plejer at dukke op. Tryk på et for at læse om det og høre det.',()=>`${symView()}<p>Bøger er lidt forskellige, så et tegn kan dukke op før eller senere i din.</p>`,
    ['Tegn over og under noderne fortæller, hvordan du skal spille.','De fleste af ordene er italienske.','Slå et tegn op her, når du møder det i et stykke.']],
  loud:['Kraftigt og svagt','Symboler, niveau 1','Bogstaver siger, hvor kraftigt du skal spille. Kiler siger, at det er ved at ændre sig.',()=>{const a=[28,29,30,31,32,33,34,35].map((d,k)=>({h:'R',d,u:2,k})), w=.95;return `
    <h3>Fra meget svagt til meget kraftigt</h3><p>Der er kun to ord bag dem alle: <i>piano</i> er svagt, og <i>forte</i> er kraftigt. <i>Mezzo</i> betyder halv, så <i>mp</i> og <i>mf</i> ligger i midten. Et tegn gælder, indtil der kommer et nyt.</p>
    ${LOUD.map(([g,name,what,v])=>`<div class="len"><div><b>${name}</b><span>${what}</span></div><svg viewBox="0 0 90 44" style="height:44px;color:inherit" aria-hidden="true">${face(g,22,30,13)}</svg>${hear(timed(five().slice(0,3),{v}))}</div>`).join('')}
    <h3>Op og ned i styrke</h3><p>En kile, der åbner sig, er et <b>crescendo</b>: lidt kraftigere for hver node. En kile, der lukker sig, er et <b>diminuendo</b> eller <b>decrescendo</b>: lidt svagere. Du kan også se dem skrevet som <i>cresc.</i> og <i>dim.</i> Den smalle ende er den svage.</p>
    ${fig(sheet(a,{gap:44,over:(X,b,S,W)=>glyph(G.p,X(0),b+4.4*S,S)+wedge(X(1),X(6)+10,b+4*S,true)+glyph(G.f,X(7),b+4.4*S,S)}),hear(a.map((x,i)=>({t:i*w,m:[midiN(x)],len:w,k:i,v:.3+i*.13}))))}
    ${(()=>{const d=a.map((x,i)=>({...x,d:35-i}));return fig(sheet(d,{gap:44,over:(X,b,S)=>glyph(G.f,X(0),b+4.4*S,S)+wedge(X(1),X(6)+10,b+4*S,false)+glyph(G.p,X(7),b+4.4*S,S)}),hear(d.map((x,i)=>({t:i*w,m:[midiN(x)],len:w,k:i,v:1.2-i*.13}))))})()}
    <p>På et klaver bliver det kraftigt, når du trykker tangenten <b>hurtigere</b> ned, ikke når du presser hårdere, efter at den er nede.</p>`},
    ['<i>p</i> er svagt, <i>f</i> er kraftigt, <i>m</i> betyder mellem.','Kilen åbner sig: kraftigere. Den lukker sig: svagere.','Et tegn gælder, indtil der kommer et nyt.'],['Spil et stykke med de tegn','touch']],
  touch:['Kort, bundet, kraftigt','Symboler, niveau 1','Små tegn ved noden fortæller din finger, hvordan den skal trykke, og hvornår den skal slippe.',()=>`
    <h3>Staccato: kort</h3><p>En prik over eller under noden. Slip tidligt, så der bliver lidt stilhed før den næste node. Slaget bliver ikke hurtigere.</p>
    ${fig(sheet(five({dot:1}),{gap:50}),hear(timed(five(),{long:.35})))}
    <h3>Legatobue: sammenhængende</h3><p>En bue over eller under forskellige noder. De spilles <b>legato</b>: Hold hver tangent, indtil den næste går ned, og løft hånden lidt til sidst. En lang bue markerer ofte en <b>frase</b>, en musikalsk sætning på ét åndedrag.</p>
    ${fig(sheet(five(),{gap:50,slur:[0,4]}),hear(timed(five(),{long:1.08})))}
    <h3>Accent: kraftigere</h3><p>Den lille kile hører kun til én node. Spil den tydeligt kraftigere end dem omkring den.</p>
    ${(()=>{const it=five().map(x=>x.k%2?x:{...x,mark:'acc',v:1.3});return fig(sheet(it,{gap:50}),hear(timed(it,{v:.5})))})()}
    <h3>Tenuto: hele længden</h3><p>En kort streg over eller under noden. Hold den hele dens tid, og læg lidt vægt i den uden at gøre den hård.</p>
    ${(()=>{const it=five({mark:'ten'});return fig(sheet(it,{gap:50}),hear(timed(it,{v:.85,long:1})))})()}
    <p>Pas på prikken. <b>Over eller under</b> noden gør den noden kort. <b>Ved siden af</b> noden gør den noden længere.</p>`,
    ['En prik over eller under er kort.','En bue over forskellige noder er sammenhængende.','En kile er kraftig, en streg holdes ud.'],['Spil et stykke med de tegn','touch']],
  rests:['Pauser og bindebuer','Symboler, niveau 1','Stilhed har sine egne tegn, ét for hver længde. Og en bindebue gør to noder til én.',()=>{const p=[['helnode',8,'rest1'],['halvnode',4,'rest2'],['fjerdedelsnode',2,1],['ottendedelsnode',1,'rest8'],['sekstendedelsnode',.5,'rest16']], w=['4 slag','2 slag','1 slag','et halvt slag','et kvart slag'];return `
    <h3>Hver node har sin pause</h3><p>En pause varer lige så længe som noden med samme navn. Tæl den, og løft hånden: Stilheden er en del af musikken.</p>
    ${p.map(([name,u,g],i)=>`<div class="len"><div><b>${name}</b><span>${w[i]}</span></div>${fig(sheet([{h:'R',d:31,u,k:0},{h:'R',rest:g,k:1}],{gap:60}))}<span></span></div>`).join('')}
    <p>Halvnodepausen og helnodepausen ligner hinanden. <b>Halvnodepausen</b> ligger på linjen som en hat. <b>Helnodepausen</b> er så tung, at den hænger nedenunder. Helnodepausen bruges også til en tom takt, uanset hvad taktarten er.</p>
    ${(()=>{const it=pic([31,2],[0,2,{rest:1}],[31,2],[0,2,{rest:1}],[31,4],[0,4,{rest:'rest2'}]);return fig(sheet(it,{gap:50,time:4,bars:[4]}),hear([...clicks(8),...timed(it)]))})()}
    <h3>En bindebue: tryk én gang, og hold for begge</h3><p>En bue mellem to noder på det <b>samme</b> sted er en bindebue. Du trykker kun på den første. Den anden lægger sin længde til, ofte hen over en taktstreg.</p>
    ${(()=>{const it=pic([30,2],[31,2],[32,4],[32,4],[30,4]);return fig(sheet(it,{gap:56,time:4,bars:[3],over:(X,b,S)=>arc(X(2)+8,X(3)+4,b-.1*S,11)}),hear([...clicks(8),{t:0,m:[64],len:.95,k:0},{t:1,m:[65],len:.95,k:1},{t:2,m:[67],len:3.95,k:2},{t:6,m:[64],len:1.9,k:4}]))})()}
    <p>En bindebue og en legatobue ser ens ud. Se på noderne: Samme node er en bindebue, forskellige noder er en legatobue.</p>`},
    ['En pause varer lige så længe som sin node.','Halvnodepausen ligger, helnodepausen hænger.','En bindebue samler den samme node: Tryk én gang.'],['Øv kun rytme','rhythm']],
  upbeat:['Optakt og punktering','Symboler, niveau 1','Ikke alle melodier begynder på slag 1, og ikke alle noder passer præcis med et slag.',()=>{const u=pic([28,2],[31,2],[31,2],[32,2],[33,4]), q=pic([30,3],[31,1],[32,2],[32,2],[31,3],[30,1],[29,4]);return `
    <h3>Optakten</h3><p>Hvis den første takt er for kort, begynder stykket med en <b>optakt</b>. Tæl de manglende slag først. Her er det 3/4 med én node før taktstregen: Tæl 1, 2, og kom ind på 3. De slag, der mangler i begyndelsen, er som regel trukket fra i den sidste takt.</p>
    ${fig(sheet(u.map((x,i)=>({...x,t:['3','1','2','3','1 2'][i]})),{gap:56,time:3,bars:[1,4]}),hear([...clicks(8,3),...timed(u,{t0:2})],HEAR,112))}
    <h3>Den punkterede fjerdedelsnode</h3><p>En prik lægger halvdelen af nodens egen længde til. Så en punkteret fjerdedelsnode er 1 + ½ = 1½ slag, og den følges som regel af en ottendedelsnode, der fylder slag to ud. Sig <b>1 og 2 og</b>: Den lange node varer under "1 og 2", og den korte kommer på det sidste "og".</p>
    ${fig(sheet(q.map((x,i)=>({...x,t:['1 + 2','+','3','4','1 + 2','+','3 4'][i]})),{gap:54,time:4,bars:[4]}),hear([...clicks(8),...timed(q)]))}`},
    ['En optakt kommer før den første hele takt.','Tæl de manglende slag, før du begynder.','Punkteret fjerdedel: halvandet slag.'],['Øv kun rytme','rhythm']],
  high:['Højt, dybt og opløsningstegn','Symboler, niveau 1','Nogle tegn sparer dig for at tælle en lang række ekstra linjer, og ét af dem ophæver kryds og b\'er.',()=>{const a=pic([32,2],[33,2],[34,2],[35,2]), led=pic([39,2],[40,2],[41,2],[42,2]), n=pic([31,2,{alt:1}],[32,2],[31,2,{nat:1}],[30,2]);return `
    <h3>Hjælpelinjer</h3><p>Når en node ligger uden for de fem linjer, har den sine egne korte linjer med. De fortsætter i samme mønster: linje, mellemrum, linje, mellemrum. Den første hjælpelinje over nodelinjerne i G‑nøglen er A, og den under er midter-C.</p>
    ${fig(sheet(led.map(x=>({...x,t:nameD(x.d)})),{gap:54}),hear(timed(led)))}
    <h3>Oktavtegnet</h3><p>Står der <i>8va</i> <b>over</b> nodelinjerne, spilles alt under den stiplede linje én oktav højere, end der står. <b>Under</b> nodelinjerne er det én oktav dybere, ofte skrevet <i>8vb</i>. Hvor linjen slutter, er alt normalt igen. <i>15ma</i> er to oktaver.</p>
    ${fig(sheet(a,{gap:54,over:(X,b,S)=>word(X(0)-4,b-5.8*S,'8va')+`<path d="M${X(0)+30} ${b-6.2*S}H${X(3)+16}V${b-5.2*S}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 4"/>`}),hear(a.map((x,i)=>({t:i,m:[midiN(x)+12],len:.98,k:i}))))}
    <h3>Opløsningstegnet</h3><p>Et kryds eller b foran en node gælder resten af takten. Et opløsningstegn sender den tilbage til den hvide tangent før det. Det ophæver også et fast fortegn fra begyndelsen af linjen, men kun i den takt.</p>
    ${fig(sheet(n.map(x=>({...x,t:['F♯','G','F','E'][x.k]})),{gap:54}),hear(timed(n)))}
    <p>Nogle gange ser du et tegn, der egentlig ikke er nødvendigt, måske i parentes. Det er en venlig påmindelse.</p>`},
    ['Hjælpelinjer fortsætter i samme mønster.','8va over: en oktav højere.','Et opløsningstegn ophæver et kryds eller et b.'],['Spil stykker med kryds og b\'er','signs']],
  repeat:['Gentagelser og slutninger','Symboler, niveau 1','Musik spilles ofte to gange, men skrives kun én gang. Tegnene her viser vej.',()=>{const a=pic([28,4],[30,4],[32,4],[30,4]), e=pic([30,4],[32,4],[31,8],[28,8]), d=pic([28,4],[30,4],[32,8],[33,4],[31,4],[29,8]);return `
    <h3>Gentagelsestegnet</h3><p>To prikker og en tyk streg: Gå tilbage, og spil det én gang til. Du går tilbage til det tegn, der vender den anden vej, eller til begyndelsen, hvis der ikke er noget.</p>
    ${fig(sheet(a,{gap:58,bars:[2],over:(X,b,S,W)=>again2(W-2,b,S)}),hear(order(a,[0,1,2,3,0,1,2,3]),HEAR,120))}
    <h3>Første og anden slutning</h3><p>Første gang spiller du takten med 1 og går tilbage. Anden gang <b>springer</b> du den takt over og går direkte til den med 2.</p>
    ${fig(sheet(e,{gap:66,bars:[2],over:(X,b,S,W)=>{const m=X(3)-20;return again2(m,b,S)+volta(X(2)-20,m,b-6.6*S,'1.')+volta(m+5,W-3,b-6.6*S,'2.',true)}}),hear(order(e,[0,1,2,0,1,3]),HEAR,120))}
    <h3>D.C. al Fine</h3><p><i>Da capo</i> betyder fra begyndelsen, og <i>Fine</i> betyder slut. Så spil til den sidste takt, gå tilbage til begyndelsen, og stop, hvor der står <i>Fine</i>.</p>
    ${fig(sheet(d,{gap:56,bars:[2,3,5],over:(X,b,S,W)=>word(X(2)-4,b-5.4*S,'Fine')+word(W-104,b+3*S,'D.C. al Fine')}),hear(order(d,[0,1,2,3,4,5,0,1,2]),HEAR,126))}
    <p>Tryk på Hør det, og følg lyset for at se rækkefølgen.</p>`},
    ['Prikker ved en tyk streg: én gang til.','Spring den første slutning over anden gang.','D.C. al Fine: fra begyndelsen, stop ved Fine.']],
  speed:['Tempo og fermater','Symboler, niveau 2','Ordet øverst i et stykke siger, hvor hurtigt det går. Andre ord undervejs siger, at tempoet ændrer sig.',()=>{const a=[28,29,30,31,32,31,30,28].map((d,k)=>({h:'R',d,u:2,k})), run=f=>{let t=0;return a.map((x,i)=>{const l=f(i), s={t,m:[midiN(x)],len:l*.97,k:i};t+=l;return s})}, c=pic([30,2],[31,2],[32,4,{mark:'ferm'}],[31,2],[29,2],[28,4]);return `
    <h3>Hvor hurtigt</h3><p>Ordene er italienske og lidt løse: De beskriver en stemning lige så meget som et tempo. Tallene er slag i minuttet og kun vejledende.</p>
    ${rows3(PACES.map(([w,m,bpm])=>[`<i>${w}</i>`,`${m}, omkring ${bpm}`,hear([...clicks(4),...timed(five().slice(0,4),{v:.8})],HEAR,bpm)]))}
    <h3>Langsommere, hurtigere og tilbage</h3><p><i>Ritardando</i>, eller <i>rit.</i>, betyder gradvis langsommere. <i>Accelerando</i>, eller <i>accel.</i>, betyder gradvis hurtigere. <i>A tempo</i> betyder tilbage til det tempo, du havde før.</p>
    <div class="two">${fig(sheet(a.slice(0,8),{gap:34,over:(X,b,S)=>word(X(3),b+4.2*S,'rit.')}),hear(run(i=>i<3?.8:.8+(i-2)*.17)))}${fig(sheet(a.slice(0,8),{gap:34,over:(X,b,S)=>word(X(0),b+4.2*S,'accel.')}),hear(run(i=>1.15-i*.1)))}</div>
    <h3>Fermaten</h3><p>Et øje over noden: Lad pulsen stå stille, og hold noden længere, end der står, ofte cirka dobbelt så længe. Fortsæt derefter.</p>
    ${fig(sheet(c,{gap:54,time:4,bars:[3]}),hear([{t:0,m:[64],len:.97,k:0},{t:1,m:[65],len:.97,k:1},{t:2,m:[67],len:3.8,k:2},{t:6.2,m:[65],len:.97,k:3},{t:7.2,m:[62],len:.97,k:4},{t:8.2,m:[60],len:2,k:5}]))}
    <h3>Små ord, der tit følger med</h3><dl><dt><i>poco</i></dt><dd>lidt</dd><dt><i>poco a poco</i></dt><dd>lidt efter lidt</dd><dt><i>molto</i></dt><dd>meget</dd><dt><i>con moto</i></dt><dd>med bevægelse</dd><dt><i>dolce</i></dt><dd>blidt og svagt</dd><dt><i>cantabile</i></dt><dd>syngende</dd><dt><i>simile</i></dt><dd>fortsæt på samme måde</dd></dl>`},
    ['Andante går, Allegro er hurtigt.','<i>rit.</i> langsommere, <i>accel.</i> hurtigere, <i>a tempo</i> tilbage igen.','En fermat: Vent på noden.']],
  pedal:['Pedalerne','Symboler, niveau 2','Den højre pedal lader strengene klinge videre, når du har sluppet tangenterne. Den gør lyden varmere og binder toner sammen, som fingrene ikke kan nå.',()=>{const c=stack([[28,30,32],[28,31,33],[29,31,34],[28,30,32]]), ms=k=>c.filter(x=>x.k==k).map(midiN), P2=(X,b,S)=>b+4*S;return `
    <h3>Ned og op</h3><p>En streg med to kroge viser det: pedalen <b>ned</b> ved den første krog og <b>op</b> ved den sidste. I ældre noder står der <i>Ped.</i> for ned og en stjerne for op. Hold hælen på gulvet, og tryk med forfoden.</p>
    <div class="two">${(()=>{const a=pic([28,2],[30,2],[32,2],[35,2]), s=a.map((x,i)=>({t:i,m:[midiN(x)],len:5-i,k:i}));return fig(sheet(a,{gap:50,over:(X,b,S)=>line(`M${X(0)} ${b+3*S}V${b+4*S}H${X(3)+22}V${b+3*S}`,1.8)}),hear(s))+fig(sheet(a,{gap:50,over:(X,b,S)=>glyph(G.ped,X(0)-4,b+4.4*S,S*.8)+glyph(G.pedup,X(3)+10,b+4.4*S,S*.8)}),hear(s))})()}</div>
    <h3>Skift af pedal</h3><p>Hvis du holder den nede, mens harmonien skifter, bliver det hele til mudder. Hvor stregen laver en spids, slipper du pedalen, <b>lige når du spiller</b> den nye akkord, og trykker den ned igen lige efter. Så hænger akkorderne sammen uden hul og uden at flyde ud.</p>
    ${fig(sheet(c,{gap:84,over:(X,b,S)=>{const y=b+4*S;return line(`M${X(0)} ${y-10}V${y}`+[1,2,3].map(k=>`H${X(k)-4}L${X(k)+5} ${y-11}L${X(k)+14} ${y}`).join('')+`H${X(3)+44}V${y-10}`,1.8)}}),hear([0,1,2,3].map(k=>({t:k*2,m:ms(k),len:2.05,k})),'▶ Med skift')+' '+hear([0,1,2,3].map(k=>({t:k*2,m:ms(k),len:9-k*2,k})),'▶ Uden skift'))}
    <h3>Den venstre pedal</h3><p><i>Una corda</i> betyder, at du trykker den venstre pedal ned: Lyden bliver svagere og lidt sløret. <i>Tre corde</i> betyder, at du slipper den igen. Mange digitale klaverer har alle tre pedaler, og nogle har kun den højre.</p>
    <h3>Hvis du kun har én pedal</h3><p>Så er det den højre, sustain-pedalen, og det er også den, du har brug for. Næsten al musik for begyndere kan spilles med den alene. Hvor der står <i>una corda</i> i noderne, spiller du bare svagere med fingrene.</p>
    <ul><li>Stil den foran din højre fod, lidt til højre for midten, og læg noget under, så den ikke glider på gulvet.</li><li>Hælen på gulvet og forfoden på pedalen. Tryk den helt ned, og lad den komme helt op igen uden et bump.</li><li>Klinger lyden videre, når foden er <b>væk</b> fra pedalen? Så virker den omvendt. Sluk klaveret, lad pedalen være, og tænd klaveret igen. Nogle pedaler har en lille kontakt til det på undersiden.</li></ul>
    <p>Øv den først med én akkord: Spil, tryk pedalen ned, slip tangenterne, og hør lyden fortsætte. Slip så pedalen, og hør den stoppe.</p>
    <h3>Hvornår du skal bruge pedalen</h3><dl><dt>Brug den</dt><dd>når noderne viser det, når hånden skal springe, og tonerne stadig skal hænge sammen, til brudte akkorder, der skal smelte sammen, og til langsomme, syngende stykker</dd><dt>Lad den være</dt><dd>til korte, adskilte toner, til hurtige skalaer, til pauser, der skal være stille, og i det meste musik fra Bachs tid</dd><dt>Skift den</dt><dd>hver gang akkorden skifter, og når melodien begynder at flyde ud</dd></dl>
    <p>Lær noderne <b>uden</b> pedal først. Den kan skjule huller og fejl, så fingrene skal kunne spille stykket uden den. Læg den så til, og lad ørerne bestemme: Lyder det mudret, så skift tidligere.</p>`},
    ['Den højre pedal holder lyden klingende.','Én pedal er nok. Lær noderne uden den først.','Skift den, når harmonien skifter.','<i>Una corda</i>: venstre pedal ned.']],
  jumps:['Segno og coda','Symboler, niveau 2','To tegn til længere spring. De ser mystiske ud, men det er bare en rute.',()=>{const a=pic([28,8],[30,8],[32,8],[31,8],[35,8]);return `
    <h3>D.S. og segno</h3><p><i>Dal segno</i> betyder fra tegnet. Når du når til <i>D.S.</i>, går du tilbage til segno, det snoede S med to prikker, og ikke helt til begyndelsen. <i>D.S. al Fine</i> betyder: og stop ved <i>Fine</i>.</p>
    <h3>Codaen</h3><p>En coda er en slutning for sig selv. Ved <i>al Coda</i> går du tilbage, som ordene siger, og spiller indtil <i>To Coda</i>. Der springer du direkte ned til codategnet, ringen med et kors, og spiller til slut.</p>
    ${fig(sheet(a,{gap:96,bars:[1,2,3,4],over:(X,b,S)=>glyph(G.segno,X(1)-22,b-5*S,S*.8)+word(X(3)-112,b-5.4*S,'To Coda',15)+glyph(G.coda,X(3)-50,b-6*S,S*.62)+word(X(3)-24,b+3*S,'D.S. al Coda',15)+glyph(G.coda,X(4)-24,b-6*S,S*.7)}),hear(order(a,[0,1,2,3,1,2,4]),HEAR,200))}
    <p>Så rækkefølgen her er takt 1, 2, 3, 4, så 2, 3 og derefter takt 5.</p>
    <h3>Før du spiller</h3><p>Følg ruten med fingeren én gang fra begyndelsen til den sidste takt. Find de steder, du springer <b>fra</b>, og de steder, du springer <b>til</b>. Så er der ingen overraskelser, mens du spiller.</p>`},
    ['D.C. går til begyndelsen, D.S. går til tegnet.','Spring kun til codaen den sidste gang.','Følg ruten, før du spiller.']],
  fast:['Trioler og sekstendedele','Symboler, niveau 3','Ét slag kan deles i to, tre eller fire lige store dele.',()=>{const e=(n,u,l)=>[...Array(n*4)].map((_,i)=>({h:'R',d:32,u:u==2/3?1:u,k:i,t:l[i%n]})), two=e(2,1,['1','+']).map((x,i)=>({...x,t:i%2?'+':i/2+1})), three=e(3,2/3,['1','la','li']).map((x,i)=>({...x,t:i%3?['','la','li'][i%3]:i/3+1})), four=e(4,.5,[]).map((x,i)=>({...x,t:i%4?['','e','+','a'][i%4]:i/4+1})), bm=(n,l)=>[0,1,2,3].map(i=>[i*n,i*n+n-1,l]), go=(it,n)=>hear([...clicks(4),...it.map((x,i)=>({t:i/n,m:[67],len:.9/n,k:i,v:i%n?.7:1}))],HEAR,66);return `
    <h3>To på et slag</h3><p>Den kender du allerede: ottendedelsnoder, som tælles 1 og 2 og.</p>${fig(sheet(two,{gap:40,time:4,beams:bm(2,1)}),go(two,2))}
    <h3>Tre på et slag: triolen</h3><p>Et lille 3-tal over noderne betyder tre lige lange noder på samme tid som to. Sig et ord med tre lige stavelser på hvert slag, eller tæl 1 la li. Lad det ikke blive til lang, kort, kort.</p>${fig(sheet(three,{gap:32,time:4,beams:bm(3,1),over:(X,b,S)=>[0,1,2,3].map(i=>`<text x="${X(i*3+1)+10}" y="${b-5.6*S}" style="font:italic 600 15px Georgia,serif">3</text>`).join('')}),go(three,3))}
    <h3>Fire på et slag: sekstendedelsnoder</h3><p>To bjælker, eller to faner, når den står alene. Tæl <b>1 e og a</b>. Sæt metronomen så langsomt, at der er plads til fire noder uden at skynde sig, og gå først derefter hurtigere.</p>${fig(sheet(four,{gap:28,time:4,beams:bm(4,2)}),go(four,4))}
    <h3>Blandet</h3><p>En ottendedelsnode og to sekstendedele deler et slag som lang, kort, kort. En punkteret ottendedelsnode og en sekstendedel giver en hoppende rytme: lang og meget kort.</p>
    <div class="two">${(()=>{const it=[[32,1],[32,.5],[32,.5],[32,1],[32,.5],[32,.5],[32,4]].map(([d,u],k)=>({h:'R',d,u,k}));return fig(sheet(it,{gap:34,beams:[[0,2,1],[1,2,2],[3,5,1],[4,5,2]]}),hear([...clicks(4),...timed(it)],HEAR,66))})()}${(()=>{const it=[[32,1.5],[32,.5],[32,1.5],[32,.5],[32,4]].map(([d,u],k)=>({h:'R',d,u,k}));return fig(sheet(it,{gap:46,beams:[[0,1,1],[2,3,1]],over:(X,b,S)=>[0,2].map(k=>`<circle cx="${X(k)+18}" cy="${b-1.5*S}" r="2" fill="currentColor"/>`+line(`M${X(k+1)+2} ${b-3.62*S}H${X(k+1)+11.6}`,5)).join('')}),hear([...clicks(4),...timed(it)],HEAR,66))})()}</div>`},
    ['En triol: tre på samme tid som to.','Sekstendedele: 1 e og a.','Begynd så langsomt, at de bliver lige lange.']],
  six:['6/8 og alla breve','Symboler, niveau 3','Ikke alle taktarter tæller fjerdedelsnoder.',()=>{const it=[28,30,32,35,32,30,28,30,32,35,32,30].map((d,k)=>({h:'R',d,u:1,k,t:k%6+1})), cut=pic([28,4],[30,4],[32,2],[31,2],[30,2],[29,2]);return `
    <h3>6/8 gynger som en båd</h3><p>8-tallet nederst betyder, at der tælles ottendedelsnoder, og der er seks af dem. De kommer i to grupper med tre, så du mærker <b>to</b> store slag i hver takt: <b>1</b> 2 3 <b>4</b> 5 6. Ét stort slag er en punkteret fjerdedelsnode.</p>
    ${fig(sheet(it,{gap:34,met:['six','eight'],bars:[6],beams:[[0,2,1],[3,5,1],[6,8,1],[9,11,1]]}),hear(it.map((x,i)=>({t:i/2,m:[midiD(x.d)],len:.48,k:i,v:i%3?.65:1.05,...(i%3?{}:{click:i%6?0:1})})),HEAR,84))}
    <p>3/4 og 6/8 har plads til lige mange ottendedelsnoder. 3/4 er tre grupper med to, og 6/8 er to grupper med tre.</p>
    <h3>C og C med streg</h3><p>Et C i stedet for tal er <b>C-takt</b>, det samme som 4/4. Med en streg igennem er det <b>alla breve</b>, altså 2/2: Halvnoden er ét slag, så du kun tæller to i hver takt. Derfor går de samme noder cirka dobbelt så hurtigt.</p>
    <div class="two">${fig(sheet(cut,{gap:44,met:'ctime',bars:[2]}),hear([...clicks(8),...timed(cut)],HEAR,104))}${fig(sheet(cut,{gap:44,met:'cut',bars:[2]}),hear([...clicks(4,2,2),...timed(cut)],HEAR,176))}</div>`},
    ['6/8 er to grupper med tre.','C er 4/4.','C med en streg tælles i to.']],
  orn:['Forsiringer','Symboler, niveau 3','Små udsmykninger omkring en node. De er hurtige og lette, og slaget venter aldrig på dem.',()=>{const one=(d,g,dx,ms,cap)=>fig(sheet([{h:'R',d,u:4,k:0},{h:'R',d:d-1,u:4,k:1}],{gap:70,over:(X,b,S)=>glyph(G[g],X(0)+dx,b-5.2*S,S)}),hear([...ms.map((m,i)=>({t:i*(ms.fast||.16),m:[m],len:i==ms.length-1?2-i*(ms.fast||.16):ms.fast||.16,k:0,v:.9})),{t:2,m:[midiD(d-1)],len:2,k:1}]));const tr=Object.assign([...Array(14)].map((_,i)=>i%2&&i<13?74:72),{fast:.125});return `
    <h3>Forslaget</h3><p>En lille node med en streg gennem halsen. Spil den så kort, du kan, og land på den store node. Den har ingen slag for sig selv.</p>
    ${fig(sheet(pic([32,4],[30,4]),{gap:80,over:(X,b,S)=>grace(X(0)-17,b-.5*S)+grace(X(1)-17,b+.5*S)}),hear([{t:0,m:[65],len:.1,k:0,v:.7},{t:.1,m:[67],len:1.85,k:0},{t:2,m:[62],len:.1,k:1,v:.7},{t:2.1,m:[64],len:1.85,k:1}]))}
    <h3>Trillen</h3><p>Skift hurtigt frem og tilbage mellem noden og den næste ovenover, så længe noden varer. Begynd langsomt med to fingre, der føles naturlige, ofte 2 og 3. Det er vigtigere, at den er jævn, end at den er hurtig.</p>${one(35,'trill',-4,tr)}
    <h3>Mordenten og dens tvilling</h3><p>En kort bølgelinje <b>med</b> en streg igennem går ned: noden, den nedenunder, noden. <b>Uden</b> stregen går den op: noden, den ovenover, noden.</p>
    <div class="two">${one(35,'mord',-8,[72,71,72])}${one(35,'strill',-8,[72,74,72])}</div>
    <h3>Dobbeltslaget</h3><p>Et S, der ligger ned. Spil rundt om noden: den ovenover, noden, den nedenunder og noden igen.</p>${one(35,'turn',-4,[74,72,71,72])}
    <h3>Den brudte akkord</h3><p>En bølgelinje foran en akkord: Spil tonerne hurtigt én efter én nedefra og op, og hold dem alle nede.</p>
    ${fig(sheet(stack([[28,30,32,35],[28,30,32,35]]).map(x=>({...x,k:x.k})),{gap:80,over:(X,b,S)=>wave(X(0)-12,b-3*S,b+1.4*S)}),hear([...[60,64,67,72].map((m,i)=>({t:i*.13,m:[m],len:2.6-i*.13,k:0})),{t:3,m:[60,64,67,72],len:2,k:1}]))}
    <p>Komponister til forskellige tider mente lidt forskellige ting, og gamle triller begynder ofte på den øverste tone. Viser bogen, hvordan det skal spilles, så følg bogen.</p>`},
    ['Forsiringer er hurtige og lette.','En trille går til noden ovenover.','Slaget fortsætter nedenunder.']],
  strong:['Kraftige tegn','Symboler, niveau 3','Når almindeligt kraftigt og svagt ikke er nok.',()=>{const a=pic([28,2],[29,2],[32,2,{v:1.5}],[30,2],[31,2],[29,2],[28,4]), m=five({mark:'marc'}), x=pic([31,2],[31,2,{alt:1}],[31,2,{alt:2}],[32,2]);return `
    <h3>Sforzando</h3><p><i>sf</i>, <i>sfz</i> eller <i>fz</i>: et pludseligt, kraftigt anslag på én node eller akkord. Lige efter er du tilbage ved den styrke, du havde før. <i>fp</i> betyder kraftigt og så straks svagt.</p>
    ${fig(sheet(a,{gap:50,over:(X,b,S)=>glyph(G.p,X(0),b+4.4*S,S)+glyph(G.sfz,X(2)-8,b+4.4*S,S)}),hear(timed(a,{v:.4})))}
    <h3>Marcato</h3><p>Et lille tag over noden: en accent med endnu mere vægt og som regel lidt luft før den næste node.</p>
    ${fig(sheet(m,{gap:50}),hear(timed(m,{v:1.35,long:.7})))}
    <h3>Tre bogstaver</h3><p><i>ppp</i> er så svagt, du kan spille, så alle noder stadig lyder. <i>fff</i> er så kraftigt, du kan, uden at lyden bliver hård. Du møder dem ikke tit.</p>
    <h3>Dobbeltkryds og dobbelt-b</h3><p>Et lille kryds hæver en node to halve tonetrin, så F med dobbeltkryds spilles på G-tangenten. To b'er i træk sænker den to. De findes, for at hvert trin i en skala kan beholde sit eget bogstav.</p>
    ${fig(sheet(x.map(n=>({...n,t:['F','F♯','F×','G'][n.k]})),{gap:60}),hear(timed(x)))}`},
    ['<i>sfz</i> rammer kun én node.','Et tag er kraftigere end en kile.','Et dobbeltkryds er to halve tonetrin op.']],
  lead:['Becifringer','Symboler, niveau 3','I sangbøger står der ofte kun en melodi og nogle bogstaver over den. Bogstaverne fortæller, hvad venstre hånd kan spille.',()=>{const rowsC=[['C','C-dur: C, E, G',[60,64,67]],['Am','A-mol: A, C, E',[57,60,64]],['G7','G‑dur med den lille septim øverst: G, B, D, F',[55,59,62,65]],['C/E','C-dur med E nederst',[52,60,64,67]],['Dm7','D-mol med den lille septim øverst: D, F, A, C',[62,65,69,72]],['Gsus4','G med kvarten i stedet for tertsen: G, C, D',[55,60,62]]];return `
    <h3>Læs bogstaverne</h3><p>Et stort bogstav alene er en <b>dur</b>-akkord. Et lille <i>m</i> gør den til <b>mol</b>. Et 7-tal lægger én tone mere til. Et bogstav efter en skråstreg er den nederste tone.</p>
    ${rows3(rowsC.map(([a,b,m])=>[a,b,hear([{t:0,m,len:2.4}])]))}
    <h3>Én akkord, fire måder at spille den på</h3><p>Ingen siger, hvordan du skal spille akkorden, så det vælger du selv. Tryk på knapperne, og hør, hvordan de samme tre toner skifter stemning.</p>
    <div class="row">${hear([0,2].map(t=>({t,m:[48,52,55],len:1.9})),'▶ Samtidig')}${hear([48,52,55,52,48,52,55,52].map((m,i)=>({t:i*.5,m:[m],len:.5})),'▶ Én ad gangen')}${hear([48,55,52,55,48,55,52,55].map((m,i)=>({t:i*.5,m:[m],len:.5})),'▶ Albertibas')}${hear([[48],[52,55],[52,55],[48],[52,55],[52,55]].map((m,i)=>({t:i*.66,m,len:.6,v:i%3?.55:1})),'▶ Vals')}</div>
    <p><b>Albertibas</b> er mønsteret nederst, øverst, midt, øverst. Du møder den i meget musik fra Mozarts tid.</p>
    <h3>Prøv det til en melodi</h3><p>Spil først kun den nederste tone i hver akkord, én i hver takt. Når det er let, spiller du hele akkorden på slag 1. Læg et mønster til sidst.</p>`},
    ['Et bogstav er dur, et lille m er mol.','Et 7-tal lægger én tone mere til.','Efter skråstregen kommer den nederste tone.'],['Spil stykker med akkorder','chords']]

};
const topicIds=Object.keys(TOPICS);
{const groups=[...new Set(topicIds.map(k=>TOPICS[k][1]))];
const item=k=>`<label><input type="radio" name="topic" id="t-${k}" value="${k}"${k=='keys'?' checked':''}><span>${TOPICS[k][0]}</span></label>`;
const box=(g,i,name)=>`<fieldset><legend>${name}</legend><button type="button" class="sec" data-fold="${i}" aria-expanded="false">${name}</button><div class="in">${topicIds.filter(k=>TOPICS[k][1]==g).map(item).join('')}</div></fieldset>`;
const sym=groups.slice(groups.indexOf(TOPICS.all[1])+1);
$('tnav').innerHTML=groups.filter(g=>!sym.includes(g)).map((g,i)=>g==TOPICS.all[1]?`<fieldset class="one"><legend>${g}</legend>${item('all')}</fieldset><div id="tsub">${sym.map((g,n)=>box(g,'s'+n,`Niveau ${n+1}`)).join('')}</div>`:box(g,i,g)).join('')}
let topicShown='';
// One part of the menu is open at a time. The levels are only there while All symbols is open.
const unfold=(b,sub)=>{for(const x of $('tnav').querySelectorAll('.sec'))x.setAttribute('aria-expanded',x==b);$('tsub').hidden=!sub;$('t-all').parentNode.classList.toggle('on',sub)};
$('tnav').addEventListener('click',e=>{const b=e.target.closest('.sec');
  if(b)unfold(b.getAttribute('aria-expanded')=='true'?null:b,$('tsub').contains(b));
  else if(e.target==$('t-all')&&topicShown=='all')unfold(null,$('tsub').hidden)});
function lesson(){
  demoStop();plays.clear();follow1=null;
  {const f=document.querySelector('[name=topic]:checked').closest('fieldset').querySelector('.sec');unfold(f,radio('topic')=='all'||$('tsub').contains(f));topicShown=radio('topic')}
  const id=radio('topic'), [name,,lead,body,short,go]=TOPICS[id], next=topicIds[topicIds.indexOf(id)+1];
  $('tbody').innerHTML=`<h2>${name}</h2><p class="lead">${lead}</p>${body()}<div class="short"><h3>Kort sagt</h3><ul>${short.map(x=>`<li>${x}</li>`).join('')}</ul></div>
  <div class="row">${!go||go[1]=='ring'&&!ringKey()?'':`<button type="button" class="hear" data-try="${go[1]}">${go[1]=='ring'?`Øv i ${KEYS[ringKey()].name}`:go[0]}</button>`}${next?`<button type="button" class="hear dark" data-next="${next}">Næste: ${TOPICS[next][0]}</button>`:''}</div>`;
}
$('tnav').addEventListener('change',()=>{lesson();document.querySelector('main').scrollTop=0;save()});
// Changing a choice inside a lesson keeps the reader's place on the page.
const again=sel=>{const m=document.querySelector('main'), y=m.scrollTop;lesson();m.scrollTop=y;const e=$('tbody').querySelector(sel);if(e)e.focus({preventScroll:true})};
function toPiece(set){for(const k in set){const e=$(k);if(e.type=='checkbox')e.checked=set[k];else e.value=set[k]}labels();show('sight');newPiece();save()}
const ringKey=()=>{const [a,b]=RING[ringNow];return KEYOF.major[a]||KEYOF.minor[b]};
const TRY={touch:()=>{$('expr').checked=true;toPiece({tune:'random',lv:+$('lv').value>3?$('lv').value:'4'})},single:()=>{show('single');save()},landmarks:()=>{picked=null;$('ask').value='name';$('pool').value='near';$('c-both').checked=true;show('single');save()},rhythm:()=>toPiece({tune:'rhythm'}),waltz:()=>toPiece({tune:'random',meter:'3'}),signs:()=>toPiece({tune:'random',scale:'auto',lv:'5'}),chords:()=>toPiece({tune:'random',scale:'auto',lv:'6',hands:'B'}),
  ring:()=>{const k=ringKey();toPiece({tune:'random',scale:k||'auto',lv:k&&+$('lv').value>2?$('lv').value:k?'3':'5'})}};
$('tbody').addEventListener('click',e=>{
  const q=s=>e.target.closest(s);let b;
  if(b=q('[data-hear]')){const [steps,bpm]=plays.get(b.dataset.hear);return demoPlay(b.closest('.two>div,figure,.len')||$('tbody'),b,steps,bpm)}
  if(b=q('[data-drill]')){$('sctype').value=scaleNow.type;$('scroot').value=scaleNow.root;show('scales');return save()}
  if(b=q('[data-scale]'))return toPiece({tune:'random',scale:b.dataset.scale});
  if(b=q('[data-try]'))return TRY[b.dataset.try]();
  if(b=q('[data-next]')){$('t-'+b.dataset.next).checked=true;lesson();document.querySelector('main').scrollTop=0;save();return}
  if(b=q('[data-pick]')){const k=b.dataset.pick, v=b.dataset.v;if(k=='gap')gapNow=+v;else if(k=='level')symLevel=+v;else (k in scaleNow?scaleNow:chordNow)[k]=v;return again(`[data-pick="${k}"][aria-pressed=true]`)}
  if(b=q('[data-ring]')){ringNow=+b.dataset.ring;return again(`[data-ring="${ringNow}"]`)}
  if(b=q('.tn[data-m],.tk[data-m],.td[data-m]')){demoStop();const m=+b.dataset.m;tone(m);flash(m,true);b.classList.add('sounds');setTimeout(()=>b.classList.remove('sounds'),260)}
});
$('tbody').addEventListener('keydown',e=>{const g=e.target.closest('[data-ring]');if(g&&(e.key=='Enter'||e.key==' ')){e.preventDefault();g.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
// A key pressed on the piano while reading: it lights up, and in Scales it is checked against the scale.
function theoryKey(m){demoStop();const ok=radio('topic')=='scales'?alongScale(m):true;flash(m,ok!==false)}
const LONG={R:'højre hånd',L:'venstre hånd',B:'begge hænder',T:'begge hænder på skift'};
// On a phone 88 keys are too thin to hit, so the keyboard zooms in on the notes in use. The rest is a swipe away.
function fit(){
  const ks=$('keys');if(innerWidth>640){ks.style.width='';return}
  const span=(hs,f)=>{const a=hs.map(f);return [Math.min(...a.map(x=>x[0])),Math.max(...a.map(x=>x[1]))]};
  const c=radio('clef'), lv=+$('lv').value, h=$('hands').value;
  const [lo,hi]=mode=='sight'&&TUNES[$('tune').value]?[h=='R'?28:21,h=='L'?26:33]:mode=='sight'?span('BT'.includes(h)?['R','L']:[h],x=>x=='L'&&lv==6?[17,28]:rangeOf(x,lv))
    :mode=='stream'?reach().slice(0,2):mode=='scales'&&sc?span(sc.hands,x=>{const a=sc.places.flat().filter(n=>n.h==x).map(n=>n.d);return [Math.min(...a),Math.max(...a)]})
    :c=='treble'?[28,39]:c=='bass'?[17,28]:[17,39];
  const n=Math.min(17,Math.max(12,hi-lo+2));
  ks.style.width=52/n*100+'%';$('kb').scrollLeft=((lo+hi)/2+.5-n/2-5)/52*ks.offsetWidth;
}
const labels=()=>{$('bpmo').value=$('bpm').value+' BPM';$('spdo').value=$('spd').value+' noder/min';const k=$('tune').value, tune=TUNES[k], hand=LONG[$('hands').value];{const [why,items]=STAGES[$('lv').value];$('lvpic').innerHTML=`<i>${sheet(items,{gap:44})}</i><small>${why}</small>`}$('lvpic').hidden=!!tune;
  $('fnames').disabled=!KINDS[$('fkind').value];for(const i of ['fclef','leap'])$(i).disabled=$('range').value=='pick';
  for(const i of ['lv','meter','bars'])$(i).disabled=!!tune;$('hands').disabled=k=='rhythm';$('scale').disabled=!!tune||k=='rhythm';$('pace').disabled=k=='rhythm';$('fresh').disabled=!!tune;
  $('open').textContent=tune?`${tune.name}, ${hand}`:k=='rhythm'?`Rytme, niveau ${$('lv').value}, ${$('bars').value} takter`:`Niveau ${$('lv').value}, ${hand}, ${$('bars').value} takter${KEYS[$('scale').value]?', '+KEYS[$('scale').value].name:''}`;rows()};
function show(m){
  halt();if(F)cancelAnimationFrame(F.raf);F=null;document.body.classList.remove('flowing');clearTimeout(timer);clear();mode=m;fade();for(const k of document.querySelectorAll('#keys .from'))k.classList.remove('from');railShow(false);
  demoStop();document.body.classList.toggle('intheory',m=='theory');document.body.classList.toggle('inscales',m=='scales');clickStop();nextKeys([]);
  for(const s of ['menu','single','stream','scales','sight','stats','theory','goals'])$(s).hidden=s!=m;
  document.body.classList.toggle('reading',m=='stats'||m=='goals');document.body.classList.toggle('atmenu',m=='menu');seenMode='';streaks();
  for(const i of document.querySelectorAll('[name=mode]'))i.checked=i.value==m;
  const seat={single:document.querySelector('#single .tools'),sight:document.querySelector('#sight .tools'),stream:document.querySelector('#stream .tools')}[m];panel(false);
  if(seat)seat.prepend($('plug'));else document.querySelector('header').insertBefore($('plug'),$('mbox'));
  if(m=='menu')dailyText();if(m=='menu')$('setslot').append($('setup'));else document.querySelector('footer').prepend($('setup'));
  document.querySelector('main').scrollTop=0;
  if(m=='stats')report();
  if(m=='theory')lesson();
  if(m=='scales')scalePage();
  if(m=='goals'){award();goalView()}
  fit();if(m=='sight')fold(roomy());
  if(m=='single')newRound();
  if(m=='sight'){if(P){engrave();tell('smsg',ready())}else newPiece()}
  if(m=='stream')flowStop();
}
$('modes').addEventListener('change',()=>{show(radio('mode'));save()});
for(const i of ['look','piano'])$(i).addEventListener('change',()=>{save();paper()});
$('beatsound').addEventListener('change',()=>{save();tryBeat()});$('trybeat').addEventListener('click',()=>tryBeat());
$('clefs').addEventListener('change',()=>{save();fit();newRound()});
$('asks').addEventListener('change',()=>{$('ask').value=radio('ask');$('ask').dispatchEvent(new Event('change'))});
for(const i of ['ask','pool','rounds'])$(i).addEventListener('change',()=>{if(i=='pool')picked=null;save();newRound()});
$('inscale').addEventListener('click',()=>{const k=report.black;$('tune').value='random';$('scale').value=scaleWith(k);if(!'BT'.includes($('hands').value)||$('hands').value=='B'&&k[0]=='L'&&+k.slice(1,3)>26)$('hands').value=k[0]; // higher than the left hand goes when it plays chords
  {const d=+k.slice(1,3),[lo,hi]=RANGE[k[0]][3];$('lv').value=Math.max(+$('lv').value,d>=lo&&d<=hi?3:4)}labels();show('sight');for(let i=0;i<60;i++){newPiece();if(P.real.some(n=>n.h==k[0]&&n.d==+k.slice(1,3)&&n.alt))break}save()});
$('drill').addEventListener('click',()=>{picked=report.drill.slice();$('ask').value='name';$('pool').value='weak';$('c-both').checked=true;show('single');save()});
$('names').addEventListener('change',()=>{save();names()});
if(self.claude)$('langbox').hidden=true;
$('lang').addEventListener('change',()=>{const v=$('lang').value;save();try{localStorage.setItem('nodetraener-lang',v)}catch{}location.href=v=='da'?'da.html':/^http/.test(location.protocol)?'./':'index.html'});
for(const i of ['metro','sound'])$(i).addEventListener('change',save);
for(const i of ['tune','lv','scale','hands','meter','bars','expr'])$(i).addEventListener('change',()=>{save();labels();fit();newPiece()});
const idle=()=>{save();rows();if(!P)return;halt();P.notes.forEach(n=>{n.st='';n.tag=null});engrave();$('report').innerHTML=about();tell('smsg',ready())};
$('pkeys').addEventListener('change',()=>{save();rows();hints();if(P&&!run)$('report').innerHTML=about()});
for(const i of ['strict','pace','ahead','fing','fingall','tell','roll'])$(i).addEventListener('change',idle);
for(const i of ['from','to'])$(i).addEventListener('change',()=>{if(+$('from').value>+$('to').value)$(i=='from'?'to':'from').value=$(i).value;idle()});
let rangeWas='near';
for(const i of ['fkind','fclef','range','flen','leap'])$(i).addEventListener('change',()=>{const p=PRESET[$('range').value];if(i=='range'&&p)$('reach').value=p.join();save();fit();if(i=='range'&&$('range').value=='pick')pickNotes(rangeWas);else if(i=='range'&&!p)ownRange();if(i=='range'){rangeWas=$('range').value=='pick'?rangeWas:$('range').value;labels()}if(F)tell('fmsg','Dit valg gælder fra næste runde.');else flowStop()});
$('bpm').addEventListener('input',()=>{labels();save();if(run){run.b0=beat();run.t0=now();run.bpm=+$('bpm').value}});
$('fkind').addEventListener('change',labels);$('fnames').addEventListener('change',()=>{save();if(F)F.items.forEach(paint);else flowStop()});
$('spd').addEventListener('input',()=>{labels();save()});
$('fresh').addEventListener('click',()=>{if(guide&&guide.find)findDeal();else newPiece()});$('open').addEventListener('click',()=>fold($('piece').hidden));
for(const [i,k] of [['play','play'],['listen','listen']])$(i).addEventListener('click',()=>{if(findGate(k))return;const same=run&&(run.kind=='wait'?'play':run.kind)==k;if(same&&soFar())return;halt();if(same){P.notes.forEach(n=>{n.st='';n.tag=null});engrave();$('report').innerHTML=about();tell('smsg',ready())}else begin(k)});
$('smaller').addEventListener('click',()=>step(-1));$('bigger').addEventListener('click',()=>step(1));
$('fgo').addEventListener('click',()=>!F?flowStart():F.size==Infinity&&F.used&&F.hit+F.missed.length?flowResult():flowStop());
document.addEventListener('visibilitychange',()=>{if(document.hidden)clickStop();if(document.hidden&&run&&!soFar('Stoppet. ')){halt();tell('smsg','Stoppet. Tryk på Start for at spille igen.')}});
let wide=0, high=0;
const ro=new ResizeObserver(()=>{const m=document.querySelector('main'), w=m.clientWidth, h=m.clientHeight, same=w==wide;m.style.setProperty('--mh',h-20+'px');document.body.style.setProperty('--mtop',Math.round(m.getBoundingClientRect().top)+'px');if(same&&h==high)return;wide=w;high=h;if(same){if(mode=='single'||mode=='stream'||mode=='scales'&&!demo)resize(zoom);return}fit();if(mode=='single'&&q)redraw();if(mode=='sight')engrave();if(mode=='stream')resize(zoom);if(mode=='stats')report();if(mode=='scales'&&!same)scalePage()});
ro.observe(document.querySelector('main'));
{const s=store.read(LEARN);if(s&&typeof s=='object')for(const k in s)if(/^[RL]\d\d$/.test(k)&&s[k]>=0&&s[k]<=SURE)learnt[k]=Math.floor(s[k])}
try{const s=JSON.parse(localStorage.getItem('nodetraener'));if(s){
  if($('c-'+s.clef))$('c-'+s.clef).checked=true;
  if(typeof s.metro=='boolean')s.metro=s.metro?'1':'0';if(typeof s.line=='boolean')s.line=s.line?'on':'off'; // these two were only on or off before
  for(const i of SET)if(s[i]!=null){if($(i).type=='checkbox')$(i).checked=s[i];else{const was=$(i).value;$(i).value=s[i];if(!$(i).value)$(i).value=was}}
  if(SIZES.includes(s.zoom))zoom=s.zoom;
  if(!s.after)$('tell').checked=false; // since 1 January 2027 it is shown after the piece
  if(s.pool==null)$('pool').value='all'; // the easy start is for new players, not for those who already chose
  if($('m-'+s.mode))mode=s.mode;if($('t-'+s.topic))$('t-'+s.topic).checked=true;
}}catch{}
// On its own web address the page looks for a newer version each minute and switches when it does not disturb.
const own=(document.currentScript&&document.currentScript.src||'').split('/').pop().replace('-da','');
const free=()=>!run&&!F&&(!guide||now()-seen>600)&&!$('tour').open&&!$('picker').open&&!$('own').open&&!$('finder').open&&(document.hidden||mode=='menu'||mode=='stats'||mode=='goals'||mode!='theory'&&now()-seen>60);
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
const lined=()=>document.body.classList.toggle('noline',$('line').value=='off');$('line').addEventListener('change',()=>{lined();save()});lined();loadGrand();
resize(zoom);
paper();names();labels();show(mode);
}

document.documentElement.dataset.started='yes';
