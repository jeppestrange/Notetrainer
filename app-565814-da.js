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
  const o=lately(), c=list.length>1?list.filter(x=>x.h+x.d!=avoid):list;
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
  if(mode=='sight')return pressSight(m,v);
  if(mode=='stream')return pressFlow(m);
  if(mode=='theory')return theoryKey(m);
  if(mode=='menu'||mode=='stats')return flash(m,true);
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
  if(mode=='menu'||mode=='stats'||mode=='theory')return tap(c);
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
function tick(accent,delay){if(ac)BEATS[$('beatsound').value](accent,ac.currentTime+Math.max(0,delay))}
function tryBeat(){audio();for(let i=0;i<4;i++)tick(i==0,.05+i*.45)}

/* ---------- Drawing shared by all modes ----------
   A pitch is a diatonic number d: C4 (middle C) = 28, one more per white key. */
const G={"p":"M274 274C243 274 221 264 203 248C189 236 186 228 182 228C177 228 180 235 171 252C164 264 149 273 123 273C64 273 32 231 1 174C-4 165 -6 160 -6 155C-6 148 -1 144 5 144C12 144 16 150 21 159C50 209 70 235 88 235C96 235 99 230 99 223C99 215 96 205 93 198L-30 -107C-33 -115 -35 -117 -45 -117H-76C-85 -117 -89 -121 -89 -130C-89 -138 -85 -142 -77 -142H116C125 -142 129 -138 129 -129C129 -121 125 -117 117 -117H77C71 -117 68 -117 68 -114C68 -113 69 -110 70 -107L115 5C117 10 119 17 124 17C129 17 132 7 148 -1C162 -8 175 -10 192 -10C288 -10 366 90 366 185C366 243 330 274 274 274ZM247 237C264 237 270 222 270 200C270 151 217 24 169 24C152 24 144 35 144 56C144 77 152 97 163 125L183 174C197 208 223 237 247 237Z","f":"M16 264C5 264 0 259 0 248C0 238 5 233 15 233H73C79 233 81 233 81 229C81 227 80 224 79 219L16 0C-12 -98 -30 -130 -70 -130C-83 -130 -88 -126 -88 -121C-88 -113 -79 -118 -64 -108C-52 -100 -44 -87 -44 -71C-44 -45 -62 -30 -89 -30C-119 -30 -141 -54 -141 -85C-141 -129 -108 -152 -66 -152C10 -152 57 -101 112 12C141 73 163 135 187 219C187 220 188 221 188 222C188 224 196 233 201 233H266C277 233 282 238 282 249C282 259 277 264 267 264H207C200 264 197 264 197 269C197 272 198 275 199 281C219 368 241 421 291 421C299 421 307 419 307 413C307 407 302 408 291 403C278 397 270 383 270 365C270 337 290 323 315 323C341 323 364 340 364 377C364 414 341 444 278 444C181 444 127 375 94 279C89 264 88 264 74 264Z","flat": "M12 -170C15 -174 18 -175 21 -175C24 -175 27 -173 27 -173C57 -156 81 -129 106 -112C195 -50 226 11 226 57C226 114 182 150 136 153C119 153 95 145 81 136C75 131 64 122 59 122C57 122 56 122 54 123C47 126 43 133 43 140C44 162 50 402 50 422C50 433 41 439 31 439C17 439 1 429 0 411C0 411 4 -160 12 -170ZM47 -81C47 -81 44 -21 44 19C44 35 45 47 46 51C53 71 93 100 116 100C145 100 157 67 157 42C157 -12 111 -66 68 -93C64 -95 61 -96 58 -96C49 -96 47 -86 47 -81Z",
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
const TAGS={'◂':'early','▸':'late',S:'sluppet for tidligt',Q:'trykket for svagt',K:'skal være kortere',L:'holdt for længe'};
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
function tuneful(h,lv,key,bars,len){
  const [lo,hi]=rangeOf(h,lv), all=span(lo,hi), leap=[,1,2,2,4,4,4][lv], deg=d=>((d-key.tonic)%7+7)%7, homes=all.filter(d=>!deg(d)), fits=(m,d)=>m.shape.every(s=>d+s>=lo&&d+s<=hi), last=a=>a[a.length-1];
  const go=(n,p,home)=>{const out=[];for(let i=0;i<n;i++){const c=all.filter(d=>Math.abs(d-p)<=leap&&Math.abs(d-home)<=leap*(n-i)), mv=c.filter(d=>d!=p&&(i<n-1||d!=home)), st=mv.filter(d=>Math.abs(d-p)==1);if(!c.length)return null;out.push(p=pick(st.length&&Math.random()<.7?st:mv.length?mv:c))}return out};
  const phrase=home=>{ // three bars that can be followed by either ending
    const a=motif(len,lv,hi-lo), c=Math.random()<.5?motif(len,lv,hi-lo):a;if(!a||!c)return null;
    const s0=pick(all.filter(d=>[0,2,4].includes(deg(d))&&fits(a,d))||[]);if(s0==null)return null;
    const one=a.shape.map(s=>s0+s), next=all.filter(d=>fits(a,d)&&Math.abs(d-s0)<=3&&Math.abs(d-last(one))<=leap);if(!next.length)return null;
    const moved=next.filter(d=>d!=s0), s1=pick(moved.length&&Math.random()<.75?moved:next), two=a.shape.map(s=>s1+s);
    const s2=pick(all.filter(d=>fits(c,d)&&Math.abs(d-last(two))<=leap));if(s2==null)return null;
    const three=c.shape.map(s=>s2+s), open=pick(all.filter(d=>[1,4].includes(deg(d))&&Math.abs(d-last(three))<=leap&&Math.abs(d-home)<6)), close=Math.abs(last(three)-home)<=leap&&last(three)!=home?three:go(three.length,last(two),home);
    if(open==null||!close)return null;
    return {beats:[a.beat,a.beat,c.beat],one,two,three,open,close,shift:s1-s0,home};
  };
  for(let tries=0;tries<400;tries++){
    const home=pick(homes), made={}, out=[];let p=null, ok=true;
    const form=FORM[bars].split(' '), near=(a,b)=>Math.abs(a-b)<=leap;
    for(const [i,f] of form.entries()){
      const after=form[i+1]&&form[i+1][0], fits=x=>x&&(p==null||near(x.one[0],p))&&(f[1]=='!'||!after||after!=f[0]&&!made[after]||near((after==f[0]?x:made[after]).one[0],x.open));
      let x=made[f[0]];if(!x)for(let k=0;k<400&&!fits(x);k++)x=phrase(home);
      made[f[0]]=x;if(!fits(x)){ok=false;break}
      const end=f[1]=='!';[x.one,x.two,end?x.close:x.three].forEach((d,i)=>out.push({beat:x.beats[i],d}));
      p=end?home:x.open;out.push({beat:lv>3&&out.length<bars-1&&Math.random()<.4?[len-2,-2]:[len],d:[p]});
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
  const made=tuneful(hands[0],lv,key,bars,len), beats=made&&made.bars.map(b=>b.beat), pats=[backing(len,lv),backing(len,lv)];
  const lead=made?lay(hands[0],(l,v,b)=>beats[b]):lay(hands[0],rhythm), line=made?made.bars.flatMap(b=>b.d):melody(lead.length,hands[0],lv,key.tonic), stack=(n,...up)=>{for(const i of up)notes.push({...n,d:n.d+i,extra:1})};
  lead.forEach((n,i)=>n.d=line[i]);
  const take=$('hands').value=='T';let ok=true;if(take){P={bars};ok=turns(notes,...rangeOf('L',lv))}
  if(hands[1]){
    const low=lay('L',(l,v,b)=>pats[b%2]), twin=(n,i)=>{const same=(a,b)=>{const x=lead.filter(m=>m.bar==a), y=lead.filter(m=>m.bar==b);return x.length==y.length&&x.every((m,j)=>m.d==y[j].d&&m.at==y[j].at)};return low.slice(0,i).find(x=>x.at==n.at&&x.u==n.u&&x.bar<n.bar&&same(x.bar,n.bar))}, [lo,hi]=lv==6?[17,24]:rangeOf('L',lv);
    let end=lo;for(let d=lo;d<=hi;d++)if(d%7==key.tonic&&(end%7!=key.tonic||Math.abs(d-21)<Math.abs(end-21)))end=d;
    let p=end;
    low.forEach((n,i)=>{
      const m=lead.filter(x=>x.t<=n.t).pop()||lead[0], c=[];
      for(let d=lo;d<=hi;d++)if((lv==6||Math.abs(d-p)<=4)&&(lv==6?[0,2,4]:[0,2,4,5]).includes((m.d-d+70)%7))if(!lead.some(x=>x.t<n.t+n.u/2&&n.t<x.t+x.u/2&&(lv==6?[0,2,4]:[0]).includes(x.d-d)))c.push(d);
      const tw=twin(n,i);p=n.d=i==low.length-1||!c.length?end:tw&&c.includes(tw.d)?tw.d:pick(c.filter(d=>d!=p).length?c.filter(d=>d!=p):c);
    });
    if(lv==6)low.forEach(n=>stack(n,2,4)); // triads
  }else if(lv==6)lead.forEach(n=>{if(n.u>3&&n.d-2>=RANGE[n.h][lv][0])stack(n,-2)}); // thirds on long notes
  for(const n of notes)n.alt=key.on.includes(n.d%7)?key.sign:0;
  notes.sort((a,b)=>a.t-b.t);
  P={key,hands:take?['R','L']:hands,per,bars,len,notes,real:notes.filter(n=>!n.rest),made,turns:take};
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
    s+=`<g data-i="${i}" data-b="${n.bar}" class="${n.st}${n.tag?' off':''}${n.bar<+$('from').value-1||n.bar>=+$('to').value?' out':''}">${noteSvg(n,x,b,S,beam)}</g>`;
  });
  const upOf=n=>{const bt=staffOf(n.h).bottom, m=n.u==1&&P.notes.find(o=>o!=n&&!o.rest&&o.u==1&&o.h==n.h&&o.bar==n.bar&&Math.floor(o.at/2)==Math.floor(n.at/2));return (m?(n.d+m.d)/2:n.d)-bt<4}, Y=n=>B(n)-(n.d-staffOf(n.h).bottom)*S/2, off=n=>n.bar<+$('from').value-1||n.bar>=+$('to').value?' class="out"':'';
  for(const n of P.notes)if(n.dot)s+=`<g data-b="${n.bar}"${off(n)}><circle class="stacc" cx="${X(n)+.59*S}" cy="${Y(n)+(upOf(n)?1:-1)*S*((n.d-staffOf(n.h).bottom)%2?1:1.35)}" r="${.2*S}" fill="currentColor"/></g>`;
  const lifted=new Set();
  for(const [a,z] of P.slurs||[]){
    const ns=P.notes.filter(n=>!n.rest&&n.h==a.h&&n.bar==a.bar&&n.at>=a.at&&n.at<=z.at), under=ns.every(upOf), k=under?1:-1, edge=n=>Y(n)+k*(under||!upOf(n)?.95:3.9)*S, x1=X(a)+.6*S, x2=X(z)+.6*S, y1=edge(a), y2=edge(z);
    const far=(under?Math.max:Math.min)(...ns.map(edge)), cy=Math.abs(far-(y1+y2)/2)*k*2+(y1+y2)/2+k*1.3*S;if(!under)lifted.add(a);
    s+=`<g data-b="${a.bar}"${off(a)}><path class="slur" d="M${x1} ${y1}Q${(x1+x2)/2} ${cy} ${x2} ${y2}Q${(x1+x2)/2} ${cy+k*.45*S} ${x1} ${y1}Z" fill="currentColor"/></g>`;
  }
  for(const d of P.dyn||[]){const at=P.place[d.bar];s+=`<g data-b="${d.bar}" class="dyn">${glyph(G[d.v],at.x,at.row*R+btm('R',S,both)+4.2*S,S)}</g>`}
  if($('fing').checked)for(const {h,first,fingers} of starts()){
    const x=X(first[0])+.6*S, b=B(first[0]), ys=first.map(n=>b-(n.d-staffOf(h).bottom)*S/2), up=first.reduce((a,n)=>a+n.d-staffOf(h).bottom,0)/first.length<4;
    const y=h=='R'?Math.min(b-4*S,Math.min(...ys)-(up?3.5:.5)*S)-(lifted.has(first[0])?1.9:first[0].dot&&!up?1.7:.6)*S:Math.max(b,Math.max(...ys)+(up?.5:3.5)*S)+(first[0].dot&&up?2.8:1.7)*S;
    s+=`<text class="finger" data-b="${first[0].bar}" x="${x}" y="${y}" style="font-size:${1.6*S}px">${fingers.join(' ')}</text>`;
  }
  box.innerHTML=`<svg height="${rows*R}" role="img" aria-label="${P.title?P.title+', ':''}${P.bars} takters musik i ${P.key.name}, ${P.per}/4">${s}${(!run||$('tell').checked)?(P.wrongs||[]).map(stray).join(''):''}<path class="cur" id="cursor" d=""/></svg>`;$('score').tabIndex=P.was&&!run?0:-1;$('score').classList.toggle('done',!!P.was&&!run);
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
function mark(n,st){n.st=st;if(st=='miss'){if(run.used)run.gone.push(n)}else{touch();log(n.h,n.d,n.alt,!n.slip)}const g=document.querySelector(`#score [data-i="${P.notes.indexOf(n)}"]`);if(g)g.setAttribute('class',st+(n.tag?' off':''))}
const ready=()=>P.tap?'Kun rytmen: tryk på en hvilken som helst tangent':P.title||P.key.name;
// Everything there is to know before playing. It is folded away behind Read more.
const about=()=>`<span>${P.tap?'Kun rytmen. Tryk på en hvilken som helst tangent i takt med noderne. Tryk på Start, så tælles der én takt for.':`${P.title||P.key.name}${signText()}. ${$('fing').checked?(innerWidth<700?'De blå tal er fingre, 1 er tommelfingeren.':fingerText())+' Tryk på':'Kig stykket igennem, og tryk så på'} Start${$('pace').value=='wait'?'. Det venter på dig ved hver node.':' for at få én takts indtælling.'}`}</span>`+(P.turns?'<span>Hænderne skiftes, to takter ad gangen.</span>':'')+(document.body.classList.contains('bykeys')?'<span>På dit klaver er midter-C Start, D er Nyt stykke, og E er Hør stykket.</span>':'')+pattern();
function newPiece(){noteShut();halt();$('report').textContent='';for(let k=0;k<25;k++){compose();const lead=P.notes.filter(n=>n.h==P.hands[0]);if(!P.made||lead.reduce((a,n)=>a+(n.rest?n.u:0),0)<=P.len*P.bars*.25)break}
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
    if(free&&lv>1)return say(`${why} Niveauet før er god øvelse lige nu.`,`Gå til niveau ${name(lv-1)}`,()=>{delete past[id.slice(0,-1)+(lv-1)];store.write(PATH,past);set('lv',lv-1)});
    return say(`${why} Hør stykket først, og prøv så igen.`,'Hør stykket',()=>$('listen').click());
  }
  const top=bpm>=+$('bpm').max, faster=(text)=>top?say('Godt spillet, og i det højeste tempo! Tag et nyt stykke.','Nyt stykke',()=>newPiece()):say(text,`Sæt til ${Math.min(+$('bpm').max,bpm+10)} BPM`,tempo(Math.min(+$('bpm').max,bpm+10)));
  if(!good)return say(right<.9?'Næsten! Tag det samme stykke én gang til.':'Noderne er rigtige. Spil det en gang til, og lyt efter slaget.','Spil det igen',again);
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
function halt(){if(run){quiet=now();lastDone=0}if(run)cancelAnimationFrame(run.raf);if(run&&run.kind=='listen'){if(P&&beat()<run.Z-.1)hush();clear();document.querySelectorAll('#score .sounds').forEach(g=>g.classList.remove('sounds'))}run=null;for(const g of document.querySelectorAll('#score [data-b]'))g.style.opacity='';document.body.classList.remove('playing');$('piece').inert=false;buttons();if($('cursor'))$('cursor').setAttribute('d','')}
function begin(kind,keep){
  noteShut();P.wrongs=[];P.was=null;
  audio();if(kind=='play'&&$('pace').value=='wait'&&!P.tap)kind='wait';
  if(kind!='play')P.known=true;
  const A=(+$('from').value-1)*P.per, Z=+$('to').value*P.per;P.seg=P.real.filter(n=>n.t>=A&&n.t<Z);
  P.notes.forEach(n=>{n.st='';n.tag=null});engrave();document.querySelector('main').scrollTop=0;
  for(const n of P.notes)n.slip=n.timed=0,n.tag=n.on=n.len=n.vel=null;if(!keep)$('report').textContent='';
  run={held:{},force:false,gone:[],quiet:0,used:0,kind,A,Z,pos:A,b0:kind=='play'?A-P.per-.15:A-.15,t0:now(),bpm:+$('bpm').value,click:kind=='play'?A-P.per:A,note:0,wrong:0,early:0,late:0,row:-1};
  document.body.classList.add('playing');railShow(false);$('piece').inert=true;tell('smsg',{play:'Gør dig klar',wait:'Tag den tid, du skal bruge',listen:'Lyt, og følg de blå noder'}[kind]);buttons();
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
  run.wrong++;n.slip=1;touch();
  ghost(svg,n.h,m,pl.x+n.at/P.len*pl.w+1.9*P.S,pl.row*P.R+btm(n.h,P.S,lines().length>1),P.S);
  tell('smsg',name&&name==nameN(n)?`${name} er rigtig, men spil den ${m>midiN(n)?'dybere':'højere'}`:`Ikke ${name||'den sorte tangent'}. Prøv igen.`,'no');
}
function sightFrame(){
  if(!run)return;
  if(run.kind=='wait')return waitFrame();
  run.lag=lag()+(delay()-lag())*.03;
  const b=beat(), spb=60/run.bpm, A=run.A, end=run.Z, ahead=b+.12/spb;
  while(run.click<end&&run.click<=ahead){if($('metro').checked&&run.kind!='listen')tick(((run.click%P.per)+P.per)%P.per==0,(run.click-b)*spb);run.click++}
  if(run.kind=='listen')while(run.note<P.seg.length&&P.seg[run.note].t<=ahead){const n=P.seg[run.note++];tone(midiN(n),(n.t-b)*spb,n.dot?Math.max(.12,n.u/2*spb*.42):Math.max(.35,n.u/2*spb*1.03),(n.h=='L'&&P.hands.length>1&&!P.turns?.62:.9)*(n.at?1:1.12)*(n.loud=='p'?.5:n.loud?1.15:1))}
  if(run.kind=='listen')sounding(heardBeat());
  if(b<A&&run.kind=='play')tell('smsg',`Indtælling: ${Math.max(1,Math.floor(b-A+P.per)+1)}`);
  else if(run.kind=='play'&&(!run.on||run.said&&now()-run.said>1.8)){run.on=1;run.said=0;tell('smsg','Spil')}
  pointer(Math.min(Math.max(heardBeat(),A),end)); // it waits at the first note during the count-in and moves with the click as it is heard
  if(run.kind=='play'&&$('ahead').checked&&b>=A){const now=Math.min(Math.floor(b/P.per),P.bars-1);if(now!=run.dim){run.dim=now;for(const g of document.querySelectorAll('#score [data-b]'))if(+g.dataset.b<=now)g.style.opacity=.06}}
  if(run.kind=='play')for(const n of P.seg)if(!n.st&&(b-n.t)*spb>rules().win+lag()){mark(n,'miss');if(!P.wrongs.some(w=>w.aim==n))say2(P.tap?'Du sprang en over':`Du ramte ikke ${nameN(n)}`)}
  if(b<A)run.quiet=now();
  if(run.kind=='play'&&now()-run.quiet>Math.max(10,2*P.per*spb)&&P.seg.some(n=>n.st=='miss')){halt();tell('smsg','Stoppet, fordi der ikke blev spillet i et stykke tid. Tryk på Start for at prøve igen.');return}
  if(b>end+(run.kind=='play'?(rules().win+lag())/spb:0)){
    settle();const k=run;if(k.kind=='play'){for(const m in k.held){const n=k.held[m];n.len=Math.max(0,heardBeat()-n.on)}P.was={bpm:k.bpm}}halt();
    if(k.kind=='listen')tell('smsg','Nu er det dig. Tryk på Start, når du er klar.');
    else{
      const hit=P.seg.filter(n=>n.st=='hit').length;
      const q=review(), all=hit==P.seg.length&&!k.wrong, good=all&&q.off<=P.seg.length*rules().slack;
      engrave(); // now with names on the missed notes and letters on the ones that were off
      tell('smsg',`${good?'Perfekt! ':''}${hit} af ${plural(P.seg.length,'note')} var rigtige${k.wrong?`, ${plural(k.wrong,'wrong '+'key')}`:''}.`,good?'yes':'');
      const used=Object.keys(TAGS).filter(x=>P.notes.some(n=>n.tag==x));
      $('report').innerHTML=!hit?'':[
        `<span><b>I takt</b> ${hit-q['◂']-q['▸']} af ${hit}${q['◂']||q['▸']?` (${[q['◂']&&q['◂']+' for tidligt',q['▸']&&q['▸']+' for sent'].filter(Boolean).join(', ')})`:''}</span>`,
        `<span><b>Holdt længe nok</b> ${hit-q.S} af ${hit}</span>`,
        k.force?`<span><b>Trykket godt ned</b> ${hit-q.Q} af ${hit}</span>`:'',
        P.seg.some(n=>n.dot&&n.st=='hit')?`<span><b>Kort, hvor der er en prik</b> ${P.seg.filter(n=>n.dot&&n.st=='hit').length-q.K} af ${P.seg.filter(n=>n.dot&&n.st=='hit').length}</span>`:'',
        k.force?louder():'',
        used.length?`<small>${used.map(x=>`${x} = ${TAGS[x]}`).join(', ')}</small>`:'',hit<P.seg.length||k.wrong||used.length?'<span>Peg på en node i musikken for at se, hvad der skete.</span>':'',+$('lv').value>2?pattern(true):''].join('');
      advise(k,hit,q['◂']+q['▸']);if(!$('again').checked)toResult();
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
const delay=()=>$('metro').checked&&ac?Math.min(.35,Math.max(0,ac.outputLatency||0)):0;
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
function strayAt(w){const S=P.S, pl=P.place[w.bar], near=w.aim&&P.place[w.aim.bar].x+w.aim.at/P.len*P.place[w.aim.bar].w;let x=pl.x+(w.b/P.per-w.bar)*pl.w;if(near!=null&&P.place[w.aim.bar].row==pl.row&&Math.abs(x-near)<1.7*S)x=near+1.8*S;return x}
// The key that was pressed by mistake, in red on the staff where the line was
function stray(w){
  const sharp=!N[SEMI.indexOf(w.m%12)], base=sharp?w.m-1:w.m, d=7*(Math.floor(base/12)-1)+SEMI.indexOf(base%12), st=d-staffOf(w.h).bottom, S=P.S;if(st<-6||st>14)return '';
  const b=P.place[w.bar].row*P.R+btm(w.h,S,lines().length>1), x=strayAt(w), y=b-st*S/2;let led='';
  for(let l=-2;l>=st;l-=2)led+=rule(x-.35*S,b-l*S/2,x+1.5*S,b-l*S/2,1.5);for(let l=10;l<=st;l+=2)led+=rule(x-.35*S,b-l*S/2,x+1.5*S,b-l*S/2,1.5);
  return `<g class="stray" data-b="${w.bar}" data-aim="${w.aim?P.notes.indexOf(w.aim):-1}">${led}${sharp?glyph(G.sharp,x-1.1*S,y,S):''}${glyph(G.black,x,y,S)}<text x="${x+.6*S}" y="${st<4?y+2.1*S:y-1.1*S}">${nameD(d)}${sharp?'♯':''}</text></g>`;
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
  flash(m,!!fit);
  if(!fit){ // it counts against the note it was meant for: the next one due within a second
    run.wrong++;touch();const aim=P.seg.find(x=>!x.st&&(x.t-b)*spb<=1);if(aim)aim.slip=1;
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
let seenAt=null;
function noteShut(){if(seenAt)seenAt.classList.remove('picked');seenAt=null;$('played').hidden=true}
function noteShow(g){
  const n=P.notes[g.dataset.i??g.dataset.aim];if(!n||run||!P.was||!n.st)return noteShut();
  if(seenAt==g&&!$('played').hidden)return;noteShut();seenAt=g;g.classList.add('picked');
  const spb=60/P.was.bpm, u=n.u/2, off=n.on==null?0:n.on-n.t, len=n.len, k=rules(), bad=P.wrongs.filter(w=>w.aim==n), x=v=>46+(v+.5)*200/(Math.max(u,off+(len||0))+1), sec=Math.abs(off*spb).toFixed(2).replace('.',',');
  const bar=(y,a,b,c)=>`<rect x="${x(a)}" y="${y}" width="${Math.max(4,x(b)-x(a))}" height="16" rx="3" fill="${c}"/>`;
  const when=n.st=='miss'?'Ikke spillet':P.tap&&n.on==null?'':Math.abs(off*spb)<=k.neat?'I takt':off<0?`${sec} sekunder for tidligt`:`${sec} sekunder for sent`;
  const held=n.st=='miss'||len==null?'':n.dot?(len>u*.75?'Holdt for længe: en prik betyder kort':'Kort, som prikken viser'):tooShort(n)?'Sluppet for tidligt':late3(n)?'Holdt for længe':'Holdt længe nok';
  const sides2=['Musik','Dig'], box=$('played');box.innerHTML=`<b>${P.tap?'Rytme':nameN(n)}</b><p>${[bad.length?`Du trykkede på ${[...new Set(bad.map(w=>keyName(w.m)))].join(', ')}`:'',when,held].filter(Boolean).join('<br>')}</p>`+(n.st=='hit'&&n.on!=null?`<svg viewBox="0 0 250 62" aria-hidden="true"><text x="0" y="19">${sides2[0]}</text>${bar(7,0,u,'var(--ink)')}<text x="0" y="49">${sides2[1]}</text>${bar(37,off,off+(len==null?u:Math.max(.05,len)),Math.abs(off*spb)<=k.neat&&held!='Holdt for længe'&&!tooShort(n)?'var(--ok)':'var(--red)')}<path d="M${x(0)} 0V62M${x(u)} 0V62" stroke="var(--ink)" stroke-width="1" stroke-dasharray="3 3" opacity=".5"/></svg>`:'');
  box.hidden=false;const p=g.getBoundingClientRect(), W=box.offsetWidth, H=box.offsetHeight, below=p.bottom+10;
  box.style.left=Math.max(8,Math.min(p.left+p.width/2-W/2,innerWidth-W-8))+'px';box.style.top=(below+H<=innerHeight-8?below:Math.max(8,p.top-H-10))+'px';
}
{const of=e=>e.target.closest('[data-i],[data-aim]');
  $('score').addEventListener('pointerover',e=>{if(e.pointerType=='mouse'){const g=of(e);if(g)noteShow(g);else noteShut()}});
  $('score').addEventListener('pointerleave',e=>{if(e.pointerType=='mouse')noteShut()});
  $('score').addEventListener('click',e=>{const g=of(e);if(g)noteShow(g);else noteShut()});
  $('score').addEventListener('keydown',e=>{const all=[...$('score').querySelectorAll('[data-i]')], i=all.indexOf(seenAt), k={ArrowRight:1,ArrowLeft:-1}[e.key];if(e.key=='Escape')noteShut();if(!k||run||!P.was)return;e.preventDefault();const g=all[Math.max(0,Math.min(all.length-1,i+k))];g.scrollIntoView({block:'nearest'});noteShow(g)});
  addEventListener('pointerdown',e=>{if(seenAt&&!e.target.closest('#score'))noteShut()});addEventListener('resize',noteShut);document.querySelector('main').addEventListener('scroll',noteShut,{passive:true});
}

/* ---------- Note stream ---------- */
let F=null;
const fhands=()=>F?F.hands:$('fclef').value=='B'?['R','L']:[$('fclef').value];
// The lowest and highest note in Note stream. They are kept for the whole grand staff and cut to the clef in use.
const PRESET={near:[21,35],all:[17,39]}, DEEP=14, TOP=42, APART=2;
const kept=()=>{const [a,b]=$('reach').value.split(',').map(Number);return a>=DEEP&&b<=TOP&&b-a>=APART?[a,b]:PRESET.near};
function reach(hs=[...$('fclef').value=='B'?'RL':$('fclef').value]){
  const min=hs.includes('L')?DEEP:28, max=hs.includes('R')?TOP:28;let [a,b]=kept();
  a=Math.min(Math.max(a,min),max-APART);b=Math.max(Math.min(b,max),a+APART);return [a,b,min,max];
}
const inReach=()=>{const [a,b]=reach();return fhands().filter(h=>h=='R'?b>=28:a<=28).flatMap(h=>span(Math.max(a,h=='R'?28:DEEP),Math.min(b,h=='R'?TOP:28)).map(d=>({h,d})))};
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
$('ownopen').addEventListener('click',ownRange);$('owndone').addEventListener('click',()=>$('own').close());$('own').addEventListener('pointerdown',e=>{if(e.target==$('own'))$('own').close()});$('own').addEventListener('keydown',e=>e.stopPropagation());$('own').addEventListener('close',()=>save());
function limitTo(w,d){setReach(w,d);handles();rows();fit()}
{let drag=null,grab=0;const box=$('ownstaff');
  box.addEventListener('pointerdown',e=>{const g=e.target.closest('.limit');if(!g||F)return;e.preventDefault();{const [a,b]=reach(), y=e.clientY-box.querySelector('svg').getBoundingClientRect().top-18, hi=y-handles.y(b,'hi'), lo=y-handles.y(a,'lo');drag=Math.abs(hi)<=Math.abs(lo)?'hi':'lo';grab=drag=='hi'?hi:lo}box.setPointerCapture(e.pointerId);box.classList.add('dragging');box.querySelector(`[data-w=${drag}]`).focus({preventScroll:true})});
  box.addEventListener('pointermove',e=>{if(!drag||F)return;const top=box.querySelector('svg').getBoundingClientRect().top, y=e.clientY-top-18-grab, [a,b,min,max]=reach(), all=span(drag=='hi'?a+APART:min,drag=='hi'?max:b-APART);
    const d=all.reduce((p,q)=>Math.abs(handles.y(q,drag)-y)<Math.abs(handles.y(p,drag)-y)?q:p);if(d!=(drag=='hi'?b:a))limitTo(drag,d)});
  const drop=()=>{if(drag){drag=null;box.classList.remove('dragging');save()}};for(const e of ['pointerup','pointercancel'])box.addEventListener(e,drop);
  box.addEventListener('keydown',e=>{const g=e.target.closest('.limit'), by={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1,PageUp:7,PageDown:-7}[e.key];if(!g||!by)return;e.preventDefault();const w=g.dataset.w,[a,b]=reach();limitTo(w,(w=='hi'?b:a)+by);save();box.querySelector(`[data-w=${w}]`).focus({preventScroll:true})})}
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
  n.el.innerHTML=noteSvg(n,0,btm(n.h,flowStage.S,flowStage.both),flowStage.S);n.el.setAttribute('class',n.st||(n.late?'miss':''));
  if(n.el.parentNode!=$('moving'))$('moving').append(n.el);
  n.el.setAttribute('transform',`translate(${n.x} 0)`);
}
function flowStop(msg='Tryk på Start, og spil hver node, når den kommer.',c=''){$('fnext').hidden=true;if(F)cancelAnimationFrame(F.raf);F=null;document.body.classList.remove('flowing');$('fgo').textContent='Start';tell('fmsg',msg,c);flowStage()}
function flowStart(){
  railShow(false);audio();$('fnext').hidden=true;F={clean:0,size:+$('flen').value||Infinity,hands:fhands(),notes:inReach(),used:0,hold:null,held:0,items:[],made:0,hit:0,wrong:0,missed:[],last:now(),since:now()};flowStage();
  spawn();F.items[0].first=1; // from the far right, so there is time to get ready

  seen=now();seenMode=mode;$('fgo').textContent='Stop';document.body.classList.add('flowing');tell('fmsg',F.size<Infinity?`${F.size} noder skal fanges`:'Tryk på Stop, når du er færdig');resize(zoom);F.raf=requestAnimationFrame(flowFrame);
}
function spawn(x=flowStage.W){
  const far=+$('leap').value, near=far&&F.prev?F.notes.filter(n=>Math.abs(n.d-F.prev.slice(1))<=far):F.notes;
  const {h,d}=pickNote(near.length?near:F.notes,F.prev);
  F.prev=h+d;F.made++;
  const n={h,d,u:2,st:'',x,born:now()};F.items.push(n);paint(n);
}
function flowFrame(){
  if(!F)return;
  const t=now(), dt=Math.min(.1,t-F.last), {W,gap,line,S}=flowStage;F.last=t; // a hidden tab simply pauses
  if(F.hold&&(F.held+=dt)>300&&F.hit+F.missed.length)return flowResult('Stoppet, fordi der ikke blev spillet i et stykke tid. ');
  if(F.held>300)return flowStop('Stoppet, fordi der ikke blev spillet i et stykke tid. Tryk på Start for at prøve igen.');
  if(innerWidth<=640){const a=F.items.find(x=>!x.st);if(a&&a!=F.eye){F.eye=a;const k=key(midiD(a.d)), kb=$('kb');if(k){const x=k.getBoundingClientRect(), y=kb.getBoundingClientRect();if(x.left<y.left+30||x.right>y.right-30)kb.scrollBy({left:x.left+x.width/2-y.left-y.width/2,behavior:'smooth'})}}}
  const last=F.items[F.items.length-1];
  if(F.made<F.size&&(!last||last.x<=W-gap))spawn();
  for(const n of F.items){
    if(!F.hold)n.x-=gap*$('spd').value/60*dt;
    if(!n.st&&!F.hold&&n.x<=line){n.x=line;n.late=1;F.hold=n;F.held=0;paint(n);tell('fmsg','For sent. Find tangenten for at komme videre.','no')} // counted at the next key press, so walking away costs nothing
    if(n.st)n.left-=dt;
    n.el.setAttribute('transform',`translate(${n.x} 0)`);
    if(n.st)n.el.setAttribute('opacity',Math.max(0,Math.min(1,n.left*3)));
  }
  F.items=F.items.filter(n=>{const keep=!n.st||n.left>0;if(!keep)n.el.remove();return keep});
  if(F.made==F.size&&!F.items.length)return flowResult();
  F.raf=requestAnimationFrame(flowFrame);
}
// How it went. A round tells it at the end, Endless when it is stopped.
function flowResult(first=''){
  const k=F, all=k.hit+k.missed.length, good=k.hit==all&&!k.wrong, often={};for(const n of k.missed){const s=`${noteName(n.h+n.d)} (${n.h=='R'?'G':'F'}‑nøglen)`;often[s]=(often[s]||0)+1}
  const miss=Object.keys(often).sort((a,b)=>often[b]-often[a]);
  flowStop(first+`${good?'Perfekt! ':''}${k.hit} af ${all} fanget${k.wrong?`, ${plural(k.wrong,'wrong '+'key')}`:''}.${miss.length?` Øv ${miss.slice(0,4).join(', ')}.`:''}`,good?'yes':'');
  if(!first&&all>=15)flowAdvice(k.clean/all);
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
  const want=midiD(f.d), n=N[SEMI.indexOf(m%12)], ok=m==want;
  flash(m,ok);
  const late=F.hold==f;F.used=1;F.held=0;touch();
  if(late&&!f.told){f.told=1;F.missed.push({h:f.h,d:f.d});log(f.h,f.d,0,false)} // one miss; the late presses count for nothing
  if(ok){
    if(!late){log(f.h,f.d,0,!f.bad,f.first?null:now()-Math.max(f.born,F.since));F.hit++;if(!f.bad)F.clean++}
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
// Saved with one fixed limit, so the numbers can be compared whatever Checking is set to.
const NEAT=.12, REACH=.4;
function logBeat(off){const r=today(), b=r.beat=r.beat||[0,0,0];b[off<-NEAT?0:off>NEAT?2:1]++;later()}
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
const mins=r=>Object.values(r.ms).reduce((a,b)=>a+b,0)/60000;
const lasted=m=>m<1&&m>0?'<1 min':m<60?`${Math.round(m)} min`:`${Math.floor(m/60)} t ${Math.round(m%60)} min`;
const back=n=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-n);return dayKey(d)};
const tally=rs=>{const t=[0,0,0,0];for(const r of rs)for(const k in r.notes)r.notes[k].forEach((v,i)=>t[i]+=v);return t};
const beats3=rs=>rs.reduce((a,r)=>a.map((v,i)=>v+((r.beat||[])[i]||0)),[0,0,0]), whole3=b=>b[0]+b[1]+b[2];
const pct=(a,b)=>b?Math.round(a/b*100):null;
/* What each page of Progress says about itself: title, what it shows, what the numbers are made of. */
const RIGHT='»Rigtig i første forsøg« betyder, at du trykkede på den rigtige tangent i tide uden at ramme en forkert først. En node, du ikke nåede, tæller som ikke rigtig.';
const ABOUT={
  now:['Overblik',()=>'Alle de noder, du øver, farvet efter, hvor godt du kan dem. Tryk på en node for at se dens tal.',p=>`${RIGHT} Tallene dækker ${p}.`,
    ()=>'Stærk er 90 % eller mere. På vej er 70 til 89 %. Skal øves er under 70 %. En node skal være prøvet mindst fire gange for at få en farve, for ét heldigt eller uheldigt forsøg siger meget lidt. Hvis flere noder ved siden af hinanden skal øves, så øv den del af nodelinjerne: Noderne dér er lette at forveksle.'],
  sides:['Stærke og svage',()=>'Dine tre bedste noder og de tre, du bør øve som de næste.',p=>`Sorteret efter, hvor tit du rammer hver node i første forsøg, blandt de noder, du har prøvet mindst fire gange. Tallene dækker ${p}.`,
    ()=>'Knapperne fører dig direkte til øvelsen: hvide tangenter i Enkeltnoder, kryds og b\'er i Spil fra bladet. Et par minutter med kun de noder hjælper mere end at spille det hele en gang til. Når en svag node når 90 %, rykker den selv over på den stærke side.'],
  notes:['Node for node',()=>'Alle de noder, du har spillet, med de svageste øverst.',(p,s)=>`${RIGHT} »8 af 10« betyder rigtig i første forsøg i 8 ud af 10 forsøg.${s=='sight'?'':' Sekunderne er den tid, du i gennemsnit bruger på at finde noden, målt i Nodestrøm.'}`,
    (p,s)=>`${s=='sight'?'':'En node kan have en høj procent og stadig være langsom. Så kan du den, men skal tænke eller tælle linjer først. Når du læser flydende, er det både rigtigt og hurtigt. '}Perioden, du vælger her, gælder også for Overblik, Stærke og svage og Rytme.`],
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
  $('empty').hidden=some;$('empty').textContent=src=='all'?EMPTY:`Her er ikke noget fra ${src=='stream'?'Nodestrøm':'Spil fra bladet'} endnu. Spil en runde, så kommer det af sig selv.`;const view=radio('view');for(const v of ['now','sides','beat','facts','notes','trend'])$(v).hidden=!some||v!=view;
  $('when2').hidden=!some||!['now','sides','beat','notes'].includes(view);$('when').hidden=view!='when';$('keepbox').hidden=view!='when';
  {const [title,text,made,deep]=ABOUT[view], span={1:'kun i dag',7:'de sidste 7 dage',30:'de sidste 30 dage',all:'alt, hvad du har øvet'}[$('period').value];
  $('atitle').textContent=title;$('atext').textContent=text();$('amade').textContent=`${FROM[src]} ${made(span,src)}`;$('adeep').textContent=deep(span,src);if(report.view!=view)$('amore').open=false;report.view=view}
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
const turn=n=>{month=new Date(month.getFullYear(),month.getMonth()+n,1);report()};
$('mprev').addEventListener('click',()=>turn(-1));$('mnext').addEventListener('click',()=>turn(1));
$('period').addEventListener('change',report);
for(const i of ['amore','tip'])$(i).addEventListener('toggle',()=>{$(i).querySelector('span').textContent=$(i).open?'Vis mindre':'Læs mere'});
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
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({noteTrainer:1,days:delta})],{type:'application/json'}));
  a.download=`nodetraener-oevelse-${dayKey()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
});
$('in').addEventListener('change',async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  let days;try{days=JSON.parse(await f.text()).days}catch{}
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
  keep();report();status(n?`Tilføjede ${n} ${n==1?'dag':'dage'} med øvelse.`:'Alt i den fil var her allerede.');
});
signIn();

/* ---------- Settings and modes ---------- */
const SET=['ask','expr','pkeys','scale','fing','tune','ahead','tell','roll','pool','rounds','pace','strict','lv','hands','meter','bars','bpm','metro','line','spd','fclef','range','flen','leap','reach','names','sound','look','piano','beatsound'];
const radio=n=>document.querySelector(`[name=${n}]:checked`).value;
// The menu: one card for each mode, with a small picture drawn from the same notes
const CARDS=[
  {m:'single',name:'Enkeltnoder',text:'Én node ad gangen i dit eget tempo. Lær navnene lidt ad gangen, eller øv afstanden fra node til node. Her tæller intet med i Fremgang.',notes:[['R',32,2,150]]},
  {m:'stream',name:'Nodestrøm',text:'Noderne glider ind fra højre. Tryk på hver af dem, før den når den røde linje. Tæller med i Fremgang.',notes:[['L',24,2,120],['R',33,2,175],['L',19,2,230]],line:78},
  {m:'sight',name:'Spil fra bladet',text:'Et nyt tilfældigt stykke hver gang, kun rytmen, eller en let melodi, du kender. Med metronom og for én eller begge hænder. Du kan høre hvert stykke først.',notes:[['R',28,2,95],['R',30,2,135],['R',32,4,175],['L',21,8,95],['R',31,2,230]],bar:215},
  {m:'stats',name:'Fremgang',text:'Din øvekalender, hvor godt du kan hver node, og om du bliver bedre.',pic:`<g fill="var(--data)">${[22,34,30,48,44,62,76].map((v,i)=>`<path d="M${34+i*30} ${118-v}h20v${v}h-20z"/>`).join('')}</g>${rule(24,118,246,118,1.3)}`},
  {m:'theory',name:'Teori',text:'Korte lektioner om noder, rytme, skalaer, tonearter og akkorder. Hver skala med fingre.',notes:[['R',28,2,95],['R',29,2,120],['R',30,2,145],['R',31,2,170],['R',32,2,195],['R',33,2,220]]}
];
$('cards').innerHTML=CARDS.map(c=>`<button type="button" data-go="${c.m}"><svg viewBox="0 0 270 ${rowH(7,true)}" aria-hidden="true">${c.pic||staves(['R','L'],7,14,268,0)}${(c.notes||[]).map(([h,d,u,x])=>noteSvg({h,d,u,st:''},x,btm(h,7,true),7)).join('')}${c.bar?rule(c.bar,btm('R',7,true)-28,c.bar,btm('L',7,true),1.2):''}${c.line?`<path class="cur" d="M${c.line} 14V${rowH(7,true)-14}"/>`:''}</svg><strong>${c.name}</strong><span>${c.text}</span></button>`).join('');
$('cards').addEventListener('click',e=>{const b=e.target.closest('button');if(b){show(b.dataset.go);save()}});
/* Today's practice: three timed steps. It never cuts anyone off, it only says when it is time to move on. */
const STEPS=[['Dine svage noder',180,'single'],['Nodestrøm',180,'stream'],['Ét stykke i Spil fra bladet',240,'sight']];
let guide=null;
function guiding(){
  if(!guide)return;
  const [,sec]=STEPS[guide.i], name=guide.i==0&&FIRST[$('pool').value]||STEPS[guide.i][0], left=Math.ceil(sec-(now()-guide.t0)), last=guide.i==STEPS.length-1;
  const text=left>0?`Trin ${guide.i+1} af ${STEPS.length}: ${name}. ${left>60?`${Math.ceil(left/60)} minutter`:left>15?'1 minut':'Et par sekunder'} tilbage.`:last?'Det var dagens øvelse. Godt gået!':`Så er det tid til trin ${guide.i+2}: ${STEPS[guide.i+1][0]}. Gør først færdig, hvad du er i gang med.`;
  if($('gtext').textContent!=text)$('gtext').textContent=text;
  $('gnext').textContent=last?'Se Fremgang':'Næste trin';
}
// What the first step is about. Nobody starts from C again after doing well on many notes.
function firstStep(){if(weakest().length)return 'weak';const o=lately();return Object.keys(o).filter(k=>k.length==3&&o[k][0]>=4).length>=12||Object.keys(learnt).filter(k=>learnt[k]>=SURE).length>=24?'all':'grow'}
const FIRST={weak:'Dine svage noder',all:'Alle noder',grow:'Nye noder'};
function guideTo(i){
  guide.i=i;guide.t0=now();$('guide').hidden=false;
  if(i==0){picked=null;$('ask').value='name';$('pool').value=firstStep();$('rounds').value='0';$('c-both').checked=true}
  guiding();show(STEPS[i][2]);
}
function guideEnd(to){
  $('ask').value=guide.ask;$('pool').value=guide.pool;$('rounds').value=guide.rounds;$('c-'+guide.clef).checked=true;
  clearInterval(guide.timer);guide=null;$('guide').hidden=true;show(to);save();
}
$('daily').addEventListener('click',()=>{if(!guide)guide={ask:$('ask').value,pool:$('pool').value,rounds:$('rounds').value,clef:radio('clef'),timer:setInterval(guiding,1000)};guideTo(0)});
function plan(){
  const was=picked;picked=null;const weak=weakest(), o=lately(), kind=firstStep();picked=was;
  const [a,b]=reach(), names=weak.map(k=>`${noteName(k)} i ${k[0]=='R'?'G':'F'}‑nøglen (${pct(o[k][1],o[k][0])} %)`);
  const say=[weak.length?`I dag: <b>${names.slice(0,-1).join(', ')}${names.length>1?' og ':''}${names[names.length-1]}</b>. Det er de noder, du oftest ikke har ramt i første forsøg de sidste 30 dage.${weak.length<6?' Nogle noder tæt på er også med.':''}`:kind=='all'?'Du har ingen svage noder lige nu, så alle noder er med. Dem, du er langsom til, kommer oftere.':'Der er ingen svage noder endnu, så du lærer noderne nogle få ad gangen. Når du har spillet Nodestrøm eller Spil fra bladet, finder dette trin selv dine svage noder.',
    `Noder fra <b>${noteName('L'+a)}</b> til <b>${noteName('R'+b)}</b>, ${$('spd').value} noder i minuttet. Noder, du ikke når eller er længe om at finde, kommer oftere.`,
    `<b>${$('open').textContent}</b>, ${$('bpm').value} slag i minuttet. Det er det, du sidst valgte i Spil fra bladet.`];
  $('plan').innerHTML=`<ol>${STEPS.map(([n,s],i)=>`<li><strong>${i==0?FIRST[kind]:n}</strong> <span>${s/60} minutter</span><p>${say[i]}</p></li>`).join('')}</ol><p>Du får besked, når det er tid til næste trin, men du bliver aldrig afbrudt.</p>`;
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
$('gnext').addEventListener('click',()=>guide.i==STEPS.length-1?guideEnd('stats'):guideTo(guide.i+1));
$('gend').addEventListener('click',()=>guideEnd('menu'));
$('home').addEventListener('click',()=>{show('menu');save()});
const save=()=>{if(guide)return;try{const s={clef:radio('clef'),mode,zoom,topic:radio('topic')};for(const i of SET)s[i]=$(i).type=='checkbox'?$(i).checked:$(i).value;localStorage.setItem('nodetraener',JSON.stringify(s))}catch{}};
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
const NAMED={from:'Første takt',to:'Sidste takt'}, OPTS=[];
for(const {el} of RAILS)for(const f of el.querySelectorAll('select,input')){
  const b=document.createElement('button'), lab=f.closest('label');b.type='button';b.className='opt';b.dataset.for=f.id;b.title=lab.title;
  b.innerHTML=`<span>${NAMED[f.id]||lab.firstChild.textContent.trim()||lab.textContent.trim()}</span><em></em>`;
  if(f.tagName=='SELECT'){b.setAttribute('aria-haspopup','listbox');b.setAttribute('aria-expanded',false)}
  lab.parentNode.insertBefore(b,f.id=='to'?lab.nextSibling.nextSibling:lab);OPTS.push([b,f]);
}
const USUAL={tune:'random',scale:'auto',meter:'4',strict:'medium',pace:'beat',again:false,fing:true,ahead:false,tell:true,roll:'roll',expr:true,pkeys:true};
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
  leap:v=>{const n=+v, at=(d,k)=>({h:d<28?'L':'R',d,k,u:2}), wide=!n||n>7, ds=n?(wide?[35-n,35]:[30,30+n]):[35,19,31,23];
    return [sheet(ds.map(at),{hands:wide?['R','L']:['R'],gap:n?44:30}),n?ds.map(d=>noteName((d<28?'L':'R')+d)).join(' – '):'']},
  pool:v=>HEADS(choices(v)),
  range:v=>{const [a,b]=v=='own'?reach():PRESET[v];return HEADS(fhands().flatMap(h=>span(Math.max(a,h=='R'?28:DEEP),Math.min(b,h=='R'?TOP:28)).map(d=>({h,d}))),true)},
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
  line:()=>[LINEAT([30,31,32].map((d,k)=>({h:'R',d,u:2,k})),94),'Viser, hvor du er'],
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
  flyShut();opened=b;b.setAttribute('aria-expanded',true);const fly=$('fly');
  fly.className=f.id=='from'||f.id=='to'?'num':f.id=='lv'?'pics':'';fly.dataset.f=f.id;fly.setAttribute('aria-label',b.firstChild.textContent);fly.innerHTML='';
  let group=null;
  for(const o of f.options){
    const g=o.parentNode.tagName=='OPTGROUP'?o.parentNode:null;if(g&&g!=group){const h=document.createElement('b');h.textContent=g.label;fly.append(h)}group=g;
    const c=document.createElement('button');c.type='button';c.setAttribute('role','option');c.setAttribute('aria-selected',o.selected);c.textContent=o.textContent;
    if(f.id=='lv'){const [why,items]=STAGES[o.value];c.innerHTML=`<span><strong>${o.textContent}</strong><small>${why}</small></span><i class="music">${sheet(items,{gap:44})}</i>`}
    c.dataset.v=o.value;c.onclick=()=>{railWait=1200;flyShut(true);if(o.value=='own'){f.value='own';rows();ownRange();return}if(!o.selected){f.value=o.value;f.dispatchEvent(new Event('change'))}rows()};fly.append(c);
  }
  fly.hidden=false;const p=b.getBoundingClientRect();
  fly.style.left=p.right+8+'px';fly.style.top=Math.max(8,Math.min(p.top-8,innerHeight-fly.offsetHeight-8))+'px';
  (fly.querySelector('[aria-selected=true]')||fly.querySelector('button')).focus({preventScroll:true});
}
for(const [b,f] of OPTS)b.addEventListener('click',()=>{if(f.tagName!='SELECT'){f.checked=!f.checked;f.dispatchEvent(new Event('change'));rows()}else if(opened==b)flyShut();else flyOpen(b,f)});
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
function sheet(items,{hands=['R'],places,gap=58,sign,time,bars=[],id='',slur,dyn}={}){
  const S=10, both=hands.length>1, n=places||Math.max(...items.map(x=>x.k))+1, x1=both?2*S:2, signs=sign?sign.n:0, x0=x1+5.6*S+signs*S+(time?3*S:0)+(items.some(x=>x.alt)&&!sign?1*S:0), W=x0+n*gap+6, H=rowH(S,both)+(both?2*S:2.6*S), X=k=>x0+k*gap;
  let s=staves(hands,S,x1,W-2,0)+rule(W-2,btm(hands[0],S,both)-4*S,W-2,btm(hands[hands.length-1],S,both),2);
  for(const h of hands){const b=btm(h,S,both), low=h=='L'?2:0;
    if(sign)(sign.sharp?[8,5,9,6,3,7,4]:[4,7,3,6,2,5,1]).slice(0,signs).forEach((st,i)=>s+=glyph(sign.sharp?G.sharp:G.flat,x1+(4+i)*S,b-(st-low)*S/2,S));
    if(time)s+=glyph(time==3?G.three:G.four,x1+(4.2+signs)*S,b-3*S,S)+glyph(G.four,x1+(4.2+signs)*S,b-S,S)}
  for(const k of bars)s+=rule(X(k)-gap*.3,btm(hands[0],S,both)-4*S,X(k)-gap*.3,btm(hands[hands.length-1],S,both),1.4);
  const beamOf=x=>{const o=items.find(y=>y.k==x.k+x.pair), b=btm(x.h,S,both), y=n=>b-(n.d-staffOf(n.h).bottom)*S/2;return {up:true,y:Math.min(y(x),y(o))-3.3*S}};
  for(const x of items)if(x.pair==1){const y=beamOf(x).y;s+=`<path d="M${X(x.k)+1.18*S-1.4} ${y}H${X(x.k+1)+1.18*S}" stroke="currentColor" stroke-width="${.5*S}"/>`}
  for(const x of items){
    const b=btm(x.h,S,both), px=X(x.k), st=x.d-staffOf(x.h).bottom, y=b-st*S/2;
    if(x.rest){s+=`<g data-k="${x.k}">${glyph(G.rest,px,b-2*S,S)}</g>`;continue}
    const chord=items.filter(o=>o.h==x.h&&o.k==x.k), stem=st<4;
    s+=`<g data-k="${x.k}" data-m="${midiN(x)}" class="tn">${x.alt&&!(sign&&!x.show)?x.alt>1?`<path d="M${px-1.15*S} ${y-.42*S}l${.84*S} ${.84*S}m0 ${-.84*S}l${-.84*S} ${.84*S}" stroke="currentColor" stroke-width="2.4"/>`:glyph(x.alt>0?G.sharp:G.flat,px-1.25*S,y,S):''}${noteSvg({...x,st:''},px,b,S,x.pair?beamOf(x):chord.length>1?{up:true,y:Math.min(...chord.map(o=>b-(o.d-staffOf(o.h).bottom)*S/2))-3.5*S,chord:1}:null)}<rect x="${px-.7*S}" y="${y-S}" width="${2.6*S}" height="${2*S}" fill="transparent"/></g>`;
    const cx=px+.6*S;
    if(x.dot)s+=`<circle cx="${cx}" cy="${y+1.5*S}" r="${.2*S}" fill="currentColor"/>`;
    if(x.f)s+=`<text class="finger" x="${cx}" y="${x.h=='L'?Math.max(b,y+(stem?.5:3.5)*S)+1.8*S:Math.min(b-4*S,y-(stem?3.5:.5)*S)-.7*S}" style="font-size:16px">${x.f}</text>`;
    if(x.t)s+=`<text x="${cx}" y="${both?btm('R',S,true)+3.7*S:chord.length>1?Math.max(b,...chord.map(o=>b-(o.d-staffOf(o.h).bottom)*S/2+.5*S))+2*S:Math.max(b,y+(stem?.5:3.5)*S)+2*S}">${x.t}</text>`;
  }
  if(slur){const [a,z]=slur.map(k=>items.find(x=>x.k==k)), y=n=>btm('R',S,both)-(n.d-staffOf('R').bottom)*S/2+.95*S, p=X(a.k)+.6*S, q=X(z.k)+.6*S, m=(p+q)/2, c=Math.max(y(a),y(z))+1.7*S;s+=`<path d="M${p} ${y(a)}Q${m} ${c} ${q} ${y(z)}Q${m} ${c+.45*S} ${p} ${y(a)}Z" fill="currentColor"/>`}
  if(dyn)s+=glyph(G[dyn],X(0),btm('R',S,both)+4.6*S,S);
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
const pills=(name,list,now)=>`<div class="pick" role="group" aria-label="${{gap:'Interval',kind:'Slags',base:'Grundtone',root:'Grundtone',type:'Type'}[name]}">${list.map(([v,t])=>`<button type="button" data-pick="${name}" data-v="${v}" aria-pressed="${v==now}">${t}</button>`).join('')}</div>`;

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
let follow1=null; // playing along with the scale: how many notes are right so far
function scaleView(){
  const {type}=scaleNow, s=SCALES[type];if(s.tab&&!s.tab[scaleNow.root])scaleNow.root={'D♭':'C♯','A♭':'G♯'}[scaleNow.root]||{'C♯':'D♭','G♯':'A♭'}[scaleNow.root]||'C';
  const root=type=='chromatic'?'C':scaleNow.root, R=scaleOf(type,root,'R'), L=scaleOf(type,root,'L');follow1={n:0,want:R.map(midiN)};
  const full=type=='chromatic'?'Kromatisk skala fra C':`${root}${{major:'-dur',minor:'-mol, naturlig',harmonic:'-mol, harmonisk'}[type]}`, k=(KEYOF[type]||{})[root];
  const keys=ns=>{const a=midiN(ns[0]), b=midiN(ns[ns.length-1]), m={};ns.forEach(n=>m[midiN(n)]={t:n.f});let lo=a, hi=b;while(!SEMI.includes(lo%12)||lo==a&&SEMI.includes(a%12)&&0)lo--;while(!SEMI.includes(hi%12))hi++;return board(lo,hi,m,true)};
  const line=[...R,...R.slice(0,-1).reverse()], both=line.map((n,i)=>({t:i*.5+(i>=R.length?0:0),m:[midiN(n)],len:.5,k:n.k}));
  const lh=[...L,...L.slice(0,-1).reverse()].map((n,i)=>({t:i*.5,m:[midiN(n)],len:.5,k:n.k}));
  return `${pills('type',Object.entries(SCALES).map(([v,x])=>[v,x.name]),type)}${s.tab?pills('root',Object.keys(s.tab).map(r=>[r,r]),root):''}
  <h3 class="big">${full}</h3><p>${s.about}</p>
  ${fig(sheet([...R.map(n=>({...n,t:nm(n)})),...L],{hands:['R','L'],gap:type=='chromatic'?44:62}),'De blå tal er fingre, 1 er tommelfingeren. Øverst er højre hånd, nederst venstre.')}
  <div class="row">${hear(both,'▶ Højre hånd',92)}${hear(lh,'▶ Venstre hånd',92)}${k?`<button type="button" class="hear" data-scale="${k}">Øv stykker i ${full}</button>`:''}</div>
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
  touch:['Udtryk','Læs noder','Noderne siger, hvad du skal spille og hvornår. Nogle få små tegn siger, hvordan det skal lyde.',()=>{
    const line=(o={})=>[28,29,30,31,32].map((d,k)=>({h:'R',d,u:2,k,...o})), play=(len,v)=>line().map((n,i)=>({t:i,m:[midiN(n)],len:i==4?Math.max(len,len>1?1.6:len):len,k:i,v}));return `
    <h3>Kraftigt og svagt</h3><p><i>f</i> står for forte, som betyder kraftigt. <i>p</i> står for piano, som betyder svagt. Tegnet gælder, indtil der kommer et nyt. Det bliver kraftigt, når du trykker tangenten hurtigere ned, ikke når du presser, efter at den er nede.</p>
    <div class="two">${fig(sheet(line(),{gap:44,dyn:'f'}),hear(play(1,1.15)))}${fig(sheet(line(),{gap:44,dyn:'p'}),hear(play(1,.4)))}</div>
    <h3>Kort og sammenhængende</h3><p>En prik over eller under en node betyder <b>staccato</b>: Slip tidligt, så der er en lille stilhed før den næste node. En bue over eller under flere noder er en <b>legatobue</b>, og de spilles <b>legato</b>: Hold hver tangent, til den næste er trykket ned.</p>
    <div class="two">${fig(sheet(line({dot:1}),{gap:44}),hear(play(.35)))}${fig(sheet(line(),{gap:44,slur:[0,4]}),hear(play(1.08)))}</div>
    <p>En prik ved siden af en node er noget andet. Den gør noden længere.</p>`},
    ['<i>f</i> er kraftigt, <i>p</i> er svagt.','En prik over eller under betyder kort.','En bue betyder sammenhængende, uden huller.'],['Spil et stykke med de tegn','touch']],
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
    ['En treklang er hver anden tone: 1, 3 og 5.','Tertsen gør den til dur eller mol.','Omvendinger er de samme toner i en ny rækkefølge.'],['Spil stykker med akkorder','chords']]
};
const topicIds=Object.keys(TOPICS);
{const groups=[...new Set(topicIds.map(k=>TOPICS[k][1]))];
$('tnav').innerHTML=groups.map(g=>`<fieldset data-cap="${g}"><legend>${g}</legend>${topicIds.filter(k=>TOPICS[k][1]==g).map(k=>`<label><input type="radio" name="topic" id="t-${k}" value="${k}"${k=='keys'?' checked':''}><span>${TOPICS[k][0]}</span></label>`).join('')}</fieldset>`).join('')}
function lesson(){
  demoStop();plays.clear();follow1=null;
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
  if(b=q('[data-scale]'))return toPiece({tune:'random',scale:b.dataset.scale});
  if(b=q('[data-try]'))return TRY[b.dataset.try]();
  if(b=q('[data-next]')){$('t-'+b.dataset.next).checked=true;lesson();document.querySelector('main').scrollTop=0;save();return}
  if(b=q('[data-pick]')){const k=b.dataset.pick, v=b.dataset.v;if(k=='gap')gapNow=+v;else (k in scaleNow?scaleNow:chordNow)[k]=v;return again(`[data-pick="${k}"][aria-pressed=true]`)}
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
    :mode=='stream'?reach().slice(0,2)
    :c=='treble'?[28,39]:c=='bass'?[17,28]:[17,39];
  const n=Math.min(17,Math.max(12,hi-lo+2));
  ks.style.width=52/n*100+'%';$('kb').scrollLeft=((lo+hi)/2+.5-n/2-5)/52*ks.offsetWidth;
}
const labels=()=>{$('bpmo').value=$('bpm').value+' BPM';$('spdo').value=$('spd').value+' noder/min';const k=$('tune').value, tune=TUNES[k], hand=LONG[$('hands').value];{const [why,items]=STAGES[$('lv').value];$('lvpic').innerHTML=`<i>${sheet(items,{gap:44})}</i><small>${why}</small>`}$('lvpic').hidden=!!tune;
  for(const i of ['lv','meter','bars'])$(i).disabled=!!tune;$('hands').disabled=k=='rhythm';$('scale').disabled=!!tune||k=='rhythm';$('pace').disabled=k=='rhythm';$('fresh').disabled=!!tune;
  $('open').textContent=tune?`${tune.name}, ${hand}`:k=='rhythm'?`Rytme, niveau ${$('lv').value}, ${$('bars').value} takter`:`Niveau ${$('lv').value}, ${hand}, ${$('bars').value} takter${KEYS[$('scale').value]?', '+KEYS[$('scale').value].name:''}`;rows()};
function show(m){
  halt();if(F)cancelAnimationFrame(F.raf);F=null;document.body.classList.remove('flowing');clearTimeout(timer);clear();mode=m;fade();for(const k of document.querySelectorAll('#keys .from'))k.classList.remove('from');railShow(false);
  demoStop();document.body.classList.toggle('intheory',m=='theory');
  for(const s of ['menu','single','sight','stream','stats','theory'])$(s).hidden=s!=m;
  document.body.classList.toggle('reading',m=='stats');document.body.classList.toggle('atmenu',m=='menu');seenMode='';
  for(const i of document.querySelectorAll('[name=mode]'))i.checked=i.value==m;
  const seat={single:document.querySelector('#single .tools'),sight:document.querySelector('#sight .tools'),stream:document.querySelector('#stream .tools')}[m];panel(false);
  if(seat)seat.prepend($('plug'));else document.querySelector('header').insertBefore($('plug'),$('mbox'));
  if(m=='menu')$('setslot').append($('setup'));else document.querySelector('footer').prepend($('setup'));
  document.querySelector('main').scrollTop=0;
  if(m=='stats')report();
  if(m=='theory')lesson();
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
$('inscale').addEventListener('click',()=>{const k=report.black;$('tune').value='random';$('scale').value=scaleWith(k);if(!'BT'.includes($('hands').value))$('hands').value=k[0];{const d=+k.slice(1,3),[lo,hi]=RANGE[k[0]][3];$('lv').value=Math.max(+$('lv').value,d>=lo&&d<=hi?3:4)}labels();show('sight');for(let i=0;i<60;i++){newPiece();if(P.real.some(n=>n.h==k[0]&&n.d==+k.slice(1,3)&&n.alt))break}save()});
$('drill').addEventListener('click',()=>{picked=report.drill.slice();$('ask').value='name';$('pool').value='weak';$('c-both').checked=true;show('single');save()});
$('names').addEventListener('change',()=>{save();names()});
if(self.claude)$('langbox').hidden=true;
$('lang').addEventListener('change',()=>{const v=$('lang').value;save();try{localStorage.setItem('nodetraener-lang',v)}catch{}location.href=v=='da'?'da.html':/^http/.test(location.protocol)?'./':'index.html'});
for(const i of ['metro','sound'])$(i).addEventListener('change',save);
for(const i of ['tune','lv','scale','hands','meter','bars','expr'])$(i).addEventListener('change',()=>{save();labels();fit();newPiece()});
const idle=()=>{save();rows();if(!P)return;halt();P.notes.forEach(n=>{n.st='';n.tag=null});engrave();$('report').innerHTML=about();tell('smsg',ready())};
$('pkeys').addEventListener('change',()=>{save();rows();hints();if(P&&!run)$('report').innerHTML=about()});
for(const i of ['strict','pace','ahead','fing','tell','roll'])$(i).addEventListener('change',idle);
for(const i of ['from','to'])$(i).addEventListener('change',()=>{if(+$('from').value>+$('to').value)$(i=='from'?'to':'from').value=$(i).value;idle()});
for(const i of ['fclef','range','flen','leap'])$(i).addEventListener('change',()=>{const p=PRESET[$('range').value];if(i=='range'&&p)$('reach').value=p.join();save();fit();if(i=='range'&&!p)ownRange();if(F)tell('fmsg','Dit valg gælder fra næste runde.');else flowStop()});
$('bpm').addEventListener('input',()=>{labels();save();if(run){run.b0=beat();run.t0=now();run.bpm=+$('bpm').value}});
$('spd').addEventListener('input',()=>{labels();save()});
$('fresh').addEventListener('click',newPiece);$('open').addEventListener('click',()=>fold($('piece').hidden));
for(const [i,k] of [['play','play'],['listen','listen']])$(i).addEventListener('click',()=>{const same=run&&(run.kind=='wait'?'play':run.kind)==k;halt();if(same){P.notes.forEach(n=>{n.st='';n.tag=null});engrave();$('report').innerHTML=about();tell('smsg',ready())}else begin(k)});
$('smaller').addEventListener('click',()=>step(-1));$('bigger').addEventListener('click',()=>step(1));
$('fgo').addEventListener('click',()=>!F?flowStart():F.size==Infinity&&F.used&&F.hit+F.missed.length?flowResult():flowStop());
document.addEventListener('visibilitychange',()=>{if(document.hidden&&run){halt();tell('smsg','Stoppet. Tryk på Start for at spille igen.')}});
let wide=0, high=0;
const ro=new ResizeObserver(()=>{const m=document.querySelector('main'), w=m.clientWidth, h=m.clientHeight, same=w==wide;m.style.setProperty('--mh',h-20+'px');document.body.style.setProperty('--mtop',Math.round(m.getBoundingClientRect().top)+'px');if(same&&h==high)return;wide=w;high=h;if(same){if(mode=='single'||mode=='stream')resize(zoom);return}fit();if(mode=='single'&&q)redraw();if(mode=='sight')engrave();if(mode=='stream')resize(zoom);if(mode=='stats')report()});
ro.observe(document.querySelector('main'));
{const s=store.read(LEARN);if(s&&typeof s=='object')for(const k in s)if(/^[RL]\d\d$/.test(k)&&s[k]>=0&&s[k]<=SURE)learnt[k]=Math.floor(s[k])}
try{const s=JSON.parse(localStorage.getItem('nodetraener'));if(s){
  if($('c-'+s.clef))$('c-'+s.clef).checked=true;
  for(const i of SET)if(s[i]!=null){if($(i).type=='checkbox')$(i).checked=s[i];else{const was=$(i).value;$(i).value=s[i];if(!$(i).value)$(i).value=was}}
  if(SIZES.includes(s.zoom))zoom=s.zoom;
  if(s.pool==null)$('pool').value='all'; // the easy start is for new players, not for those who already chose
  if($('m-'+s.mode))mode=s.mode;if($('t-'+s.topic))$('t-'+s.topic).checked=true;
}}catch{}
// On its own web address the page looks for a newer version each minute and switches when it does not disturb.
const own=(document.currentScript&&document.currentScript.src||'').split('/').pop().replace('-da','');
const free=()=>!run&&!F&&!guide&&(document.hidden||mode=='menu'||mode=='stats'||mode!='theory'&&now()-seen>60);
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
