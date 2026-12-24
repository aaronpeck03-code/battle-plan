window.Party=(()=>{
const $=s=>document.querySelector(s);
const app=$('#app');
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const LEVELS=[['easy','Younger kid'],['medium','Older kid'],['expert','Adult']];
const LN=Object.fromEntries(LEVELS);
const lab=p=>p&&p.lvl&&LN[p.lvl]?`${p.name} (${LN[p.lvl]}${p.lvl==='easy'&&p.ultra?' \u00b7 Ultra easy':''})`:(p?p.name:'');

let ac,muted=false;
function tone(f,d,type,t0,vol){if(muted)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+(t0||0);o.type=type||'sine';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(vol||.15,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
const sfx={
unlock(){tone(.01,.01)},
good(){tone(660,.12,'triangle');tone(880,.16,'triangle',.08)},
bad(){tone(200,.25,'square',0,.1)},
beep(){tone(880,.12,'square',0,.08)},
buzz(){tone(180,.9,'sawtooth',0,.14);tone(120,.9,'square',.05,.1)},
crash(){[1800,1400,2200,1100].forEach((f,i)=>tone(f,.12,'triangle',i*.03,.08));tone(90,.3,'sawtooth',0,.12)},
thud(){tone(110,.25,'sine',0,.25);tone(70,.3,'square',.02,.1)},
whoosh(){tone(500,.3,'sawtooth',0,.05);tone(300,.3,'sawtooth',.05,.05)},
win(){[523,659,784,1047].forEach((f,i)=>tone(f,.24,'triangle',i*.11))},
lose(){[600,450,320,200].forEach((f,i)=>tone(f,.22,'sawtooth',i*.12,.09))}};

const SONG=[[523,659,784,659],[587,698,880,698],[523,659,784,1047],[494,587,784,587],[440,523,659,523],[494,587,698,587],[523,659,784,659],[392,494,587,784]];
let mt=null,mstep=0,gm=true;try{gm=localStorage.getItem('bp.gm')!=='0'}catch(e){}
function music(on,tempo){clearInterval(mt);mt=null;if(!on||!gm)return;const ms=tempo||170;mstep=0;
mt=setInterval(()=>{const bar=SONG[Math.floor(mstep/4)%SONG.length],n=bar[mstep%4];tone(n,.16,'triangle',0,.07);if(mstep%4===0)tone(n/4,.3,'sine',0,.12);if(mstep%2===1)tone(3000,.03,'square',0,.015);mstep++},ms)}

const LITE=!!window.PARTY_LITE;
const mb=LITE?null:$('#mute');
if(mb)mb.onclick=()=>{muted=!muted;mb.setAttribute('aria-pressed',muted);mb.innerHTML=muted?'Sound<br>off':'Sound<br>on'};

const BOARD='board.html';
const PAGE=(location.pathname.split('/').pop()||'board.html');
const NET={room:null,db:null,host:false,me:'',now:'',busy:false,solo:false,ls:[],onTurn:null,onResult:null,seen:{}};
try{NET.host=localStorage.getItem('bp.host')==='1';NET.me=localStorage.getItem('bp.me')||''}catch(e){}
const fire=()=>NET.ls.forEach(f=>{try{f()}catch(e){}});
const pres=()=>{if(NET.room)NET.room.presence({bp:{host:NET.host,me:NET.me,page:PAGE,now:NET.now}}).catch(()=>{})};
const peersBp=()=>NET.room?NET.room.peers().filter(p=>p.presence&&p.presence.bp):[];
const newest=a=>a.sort((x,y)=>(y.updatedAt||0)-(x.updatedAt||0))[0]||null;
const hostPeer=()=>newest(peersBp().filter(p=>!p.sameTab&&p.presence.bp.host));
const following=()=>!!(NET.room&&!NET.host&&!NET.solo&&hostPeer());
const claimedBy=name=>{const k=String(name||'').toLowerCase();return newest(peersBp().filter(p=>!p.sameTab&&!p.presence.bp.host&&String(p.presence.bp.me||'').toLowerCase()===k))};
const net={get room(){return NET.room},get host(){return NET.host},get me(){return NET.me},following,hostPeer,claimedBy,peers:peersBp,
on(f){NET.ls.push(f)},setNow(t){NET.now=String(t||'');pres()},
setHost(on){NET.host=!!on;try{localStorage.setItem('bp.host',on?'1':'')}catch(e){}pres();fire()},
setMe(n){NET.me=String(n||'');try{localStorage.setItem('bp.me',NET.me)}catch(e){}pres();fire()},
stopFollowing(){NET.solo=true;fire()},
emit(t,d){return NET.room?NET.room.emit(t,d).catch(()=>{}):Promise.resolve()}};

const tally={get(){try{return JSON.parse(localStorage.getItem(TK))||{}}catch(e){return{}}},
add(name,pts){name=String(name||'').trim();if(!name||!pts)return;const t=tally.get(),k=name.toLowerCase();t[k]=t[k]||{name,pts:0};t[k].pts+=pts;t[k].name=name;try{localStorage.setItem(TK,JSON.stringify(t))}catch(e){}if(NET.db)NET.db.doc('party/tally').set({items:t}).catch(()=>{})},
list(){return Object.values(tally.get()).sort((a,b)=>b.pts-a.pts)},
reset(){try{localStorage.removeItem(TK)}catch(e){}if(NET.db)NET.db.doc('party/tally').set({items:{}}).catch(()=>{})}};

let keyHook=null;
if(!LITE)addEventListener('keydown',e=>{
if(e.metaKey||e.ctrlKey||e.altKey)return;
if(keyHook&&keyHook(e))return;
if(e.key==='Enter'&&e.target.tagName!=='BUTTON'){const b=document.querySelector('.primary');if(b&&!b.disabled){e.preventDefault();b.click()}}});
const onKey=f=>{keyHook=f};

const CK='bp.cues';
const cues=()=>{try{return JSON.parse(localStorage.getItem(CK))||{}}catch(e){return{}}};
const TRACKS=['Theme from Home Alone (Somewhere in My Memory)','Holiday Flight','The House','Star of Bethlehem','Man of the House','White Christmas','Scammed by a Kindergartener','Please Come Home for Christmas','Follow That Kid!','Making the Plane','O Holy Night','Carol of the Bells','Star of Bethlehem (song)','Setting the Trap','Somewhere in My Memory (song)','The Attack on the House','Mom Returns and Finale','Have Yourself a Merry Little Christmas','We Wish You a Merry Christmas / End Title'];
const PL='https://open.spotify.com/playlist/1GmpeYrS2ME4oBUBUeirRp';
const DEF={'stairs.html':'Setting the Trap','swing.html':'The Attack on the House','ornaments.html':'Carol of the Bells','sticky.html':'Follow That Kid!','sparkler.html':'Making the Plane','wobble.html':'Holiday Flight','quotes.html':'Man of the House','cars.html':'White Christmas','feathers.html':'Scammed by a Kindergartener','hotpotato.html':'Please Come Home for Christmas','freeze.html':'Have Yourself a Merry Little Christmas','zipline.html':'Mom Returns and Finale'};
function cueBlock(withMusic){const saved=cues()[PAGE],c=typeof saved==='string'?saved:(DEF[PAGE]||''),known=c===''||TRACKS.includes(c);
return `<div class="cue" style="display:grid;gap:8px;margin:0 0 18px"><label for="cuesel">Music cue
<select id="cuesel" style="font-size:17px;min-height:48px;border-radius:10px;border:0;padding:8px 10px;background:var(--ink,#fdf8ef);color:#0d2a22;width:100%">
<option value=""${c===''?' selected':''}>No song for this game</option>
${TRACKS.map((t,n)=>`<option value="${esc(t)}"${t===c?' selected':''}>${n+1}. ${esc(t)}</option>`).join('')}
<option value="__other"${known?'':' selected'}>Something else (type it)</option></select></label>
<input id="cue" maxlength="80" autocomplete="off" placeholder="Type a song" value="${known?'':esc(c)}" aria-label="Song to play"${known?' hidden':''}>
<a href="${PL}" style="color:var(--gold,#f6c445);font-weight:800">Open the playlist in Spotify</a>
${withMusic?`<div><button class="sg ${gm?'on':''}" id="gmt" aria-pressed="${gm}">Game music: ${gm?'On':'Off'}</button></div>`:''}</div>`}
function cueSave(v){const c=cues();c[PAGE]=v;try{localStorage.setItem(CK,JSON.stringify(c))}catch(e){}if(NET.db)NET.db.doc('party/cues').set({items:c}).catch(()=>{})}
function cueBind(){const sel=$('#cuesel'),i=$('#cue');
if(sel)sel.onchange=()=>{if(sel.value==='__other'){i.hidden=false;i.focus();cueSave(i.value)}else{i.hidden=true;cueSave(sel.value)}};
if(i)i.oninput=()=>cueSave(i.value);
const g=$('#gmt');if(g)g.onclick=()=>{gm=!gm;try{localStorage.setItem('bp.gm',gm?'1':'0')}catch(e){}if(!gm)music(false);g.classList.toggle('on',gm);g.setAttribute('aria-pressed',gm);g.textContent='Game music: '+(gm?'On':'Off')}}
function intro(o,next){
app.innerHTML=`<section class="panel"><p class="big" style="margin-top:0">${esc(o.goal)}</p>
${o.bullets&&o.bullets.length?`<ul>${o.bullets.map(b=>`<li>${esc(b)}</li>`).join('')}</ul>`:''}
${cueBlock(!!o.music)}<button class="btn primary" id="go">${esc(o.go||"Let's go")}</button></section>`;
cueBind();$('#go').onclick=()=>{sfx.unlock();next()};scrollTo(0,0)}

const RK='bp.roster';
const roster={load(){try{return JSON.parse(localStorage.getItem(RK))}catch(e){return null}},
put(r){try{localStorage.setItem(RK,JSON.stringify(r))}catch(e){}if(NET.db)NET.db.doc('party/roster').set(r).catch(()=>{})},
save(st){roster.put({mode:st.mode,teams:st.lists.teams.map(({name,lvl,ultra})=>({name:name||'',lvl:lvl||'',ultra:!!ultra})),players:st.lists.players.map(({name,lvl,ultra})=>({name:name||'',lvl:lvl||'',ultra:!!ultra}))})}};

function setup(o,st,next){
const modes=o.modes||['teams','players'];
if(!st.lists){const R=roster.load()||{};st.lists={teams:(R.teams||[]).map(x=>({...x})),players:(R.players||[]).map(x=>({...x}))};
st.mode=R.mode&&modes.includes(R.mode)?R.mode:(modes.includes(st.mode)?st.mode:modes[0])}
if(!modes.includes(st.mode))st.mode=modes[0];
const T=st.mode==='teams',who=T?'Team':'Player',L=st.lists[st.mode];
if(T){while(L.length<2)L.push({name:'',lvl:''});L.length=2}
if(!L.length)L.push({name:'',lvl:''});
const min=o.min||1,known=L.some(p=>p.name);
app.innerHTML=`<section class="panel"><h2>Who's playing?</h2>
${known?'<p class="mut" style="margin:4px 0 0">Same crew as last game. Make any changes, then start.</p>':''}
${modes.length>1?`<div class="seg" role="radiogroup" aria-label="Play as">${modes.map(k=>`<button class="sg ${st.mode===k?'on':''}" data-m="${k}" role="radio" aria-checked="${st.mode===k}">${k==='teams'?'Teams':'Players'}</button>`).join('')}</div>`:''}
${L.map((p,i)=>`<fieldset${p.sit?' style="opacity:.55"':''}><legend>${who} ${i+1}${p.sit?' \u00b7 sitting out':''}</legend><label for="n${i}">${T?'Team name':'Name'}<input id="n${i}" autocomplete="off" maxlength="16" placeholder="${who} ${i+1}" value="${esc(p.name)}"></label>
${o.levels&&!p.sit?`<div class="lv">${LEVELS.map(([k,t])=>`<button class="sg ${p.lvl===k?'on':''}" data-t="${i}" data-l="${k}" aria-pressed="${p.lvl===k}">${t}</button>`).join('')}${p.lvl==='easy'?`<button class="sg ${p.ultra?'on':''}" data-u="${i}" aria-pressed="${!!p.ultra}">Ultra easy: ${p.ultra?'On':'Off'}</button>`:''}</div>`:''}
${T?'':`<div class="lv"><button class="sg" data-s="${i}">${p.sit?'Back in this game':'Sit out this game'}</button><button class="sg rm" data-r="${i}">Remove for all games</button></div>`}
<div class="err" id="e${i}" aria-live="polite"></div></fieldset>`).join('')}
<div class="err" id="eall" aria-live="polite"></div>
<div class="btns" style="justify-content:flex-start">${T?'':'<button class="btn alt" id="add">Add player</button>'}<button class="btn primary" id="go">Start</button></div></section>`;
const keep=()=>L.forEach((p,i)=>{const e=$('#n'+i);if(e)p.name=e.value});
const again=()=>setup(o,st,next);
app.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{keep();st.mode=b.dataset.m;again()});
app.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{keep();L[+b.dataset.t].lvl=b.dataset.l;again()});
app.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{keep();const p=L[+b.dataset.u];p.ultra=!p.ultra;again()});
app.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{keep();const p=L[+b.dataset.s];p.sit=!p.sit;again()});
app.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{keep();L.splice(+b.dataset.r,1);roster.save(st);again()});
const add=$('#add');if(add)add.onclick=()=>{keep();L.push({name:'',lvl:''});again();$('#n'+(L.length-1)).focus()};
$('#go').onclick=()=>{keep();let ok=true;
L.forEach((p,i)=>{p.name=(p.name||'').trim()||`${who} ${i+1}`;const m=o.levels&&!p.sit&&!p.lvl?'Pick a level.':'';if(m){$('#e'+i).textContent=m;ok=false}});
const act=L.filter(p=>!p.sit);
if(act.length<min){ok=false;$('#eall').textContent=`At least ${min} ${min>1?'players need':'player needs'} to be in.`}
if(!ok)return;roster.save(st);st.players=act.map(({name,lvl,ultra})=>({name,lvl,ultra:!!ultra}));next()};
scrollTo(0,0)}

function snap(st){const H=window.claude?.hot;H?.snapshot?.(()=>({mode:st.mode,lists:st.lists}));return H}
function boot(st,go){const H=window.claude?.hot;const f=d=>{if(d&&d.lists&&d.mode){st.lists=d.lists;st.mode=d.mode}go()};H?.ready?H.ready(f):f(H?.data??{})}

function run(cfg){
const st={mode:(cfg.modes||['teams'])[0],players:[],order:[],turn:0,round:1,wins:[],res:[]};
snap(st);
const toIntro=()=>{onKey(null);intro(cfg,toSetup)};
const toSetup=()=>{onKey(null);setup(cfg,st,()=>{st.wins=st.players.map(()=>0);st.round=1;st.order=st.players.map((_,i)=>i);newRound()})};
function newRound(){st.turn=0;st.res=[];st.tallied=0;turn()}
function turn(){onKey(null);const i=st.order[st.turn],p=st.players[i];net.setNow(`${p.name} is up`);
const c=NET.host?claimedBy(p.name):null;
if(c){const id=Math.random().toString(36).slice(2),msg={id,page:PAGE,round:st.round,player:{name:p.name,lvl:p.lvl||'',ultra:!!p.ultra}};
app.innerHTML=`<section class="panel center"><p class="mut">Round ${st.round}</p><h2>${esc(p.name)}, you're up</h2><p class="big">Play on your phone now.</p><p class="mut" id="wt">Waiting for ${esc(p.name)}'s turn to finish...</p><div class="btns"><button class="btn alt" id="here">Play on this screen instead</button></div></section>`;
net.emit('turn',msg);const re=setInterval(()=>net.emit('turn',msg),3000);
const stop=()=>{clearInterval(re);NET.onResult=null};
NET.onResult=m=>{const d=m&&m.data;if(!d||d.id!==id||!d.res||typeof d.res!=='object')return;stop();
const r={score:+d.res.score||0,won:!!d.res.won,head:String(d.res.head||''),line:String(d.res.line||''),stat:String(d.res.stat||'')};
app.innerHTML=`<section><div class="meta"><span>${esc(lab(p))}</span><span class="left">Played on their phone</span></div><div id="stage"></div><div id="bottom"></div></section>`;showRes(i,r)};
$('#here').onclick=()=>{stop();play()};scrollTo(0,0);return}
app.innerHTML=`<section class="panel center"><p class="mut">Round ${st.round}</p><h2>${esc(p.name)}, you're up</h2>${cfg.turnLine?`<p class="big">${esc(cfg.turnLine(p))}</p>`:''}<button class="btn primary" id="go">Go</button></section>`;
$('#go').onclick=()=>play();scrollTo(0,0)}
function play(){const i=st.order[st.turn],p=st.players[i];
app.innerHTML=`<section><div class="meta"><span>${esc(lab(p))}</span><span class="left" id="hud"></span></div><div id="stage"></div><div id="bottom"></div></section>`;
scrollTo(0,0);
net.setNow(`${p.name} is playing`);
cfg.play({stage:$('#stage'),bottom:$('#bottom'),hud:t=>{const h=$('#hud');if(h)h.textContent=t},player:p,lvl:p.lvl||'medium',ultra:!!(p.ultra&&p.lvl==='easy'),onKey},r=>showRes(i,r))}
function showRes(i,r){onKey(null);st.res[i]=r;
r.won?setTimeout(sfx.win,150):setTimeout(sfx.lose,250);
const last=st.turn>=st.order.length-1;
$('#bottom').innerHTML=`<div class="res ${r.won?'win':'lose'}"><h2>${esc(r.head)}</h2>${r.line?`<p class="big">${esc(r.line)}</p>`:''}${r.stat?`<p class="mut">${esc(r.stat)}</p>`:''}<div class="btns"><button class="btn primary" id="next">${last?(st.order.length>1?'See who won':'Done'):'Next up'}</button></div></div>`;
$('#next').onclick=()=>{if(last)final();else{st.turn++;turn()}};
$('#bottom').scrollIntoView({behavior:'smooth',block:'nearest'})}
function final(){onKey(null);net.setNow('Round results');
const r=st.order.map(i=>({i,name:st.players[i].name,res:st.res[i]})),solo=r.length===1;
const best=Math.max(...r.map(x=>x.res.score)),top=r.filter(x=>x.res.score===best);
let head;if(solo)head=r[0].res.won?'You did it':'Better luck next round';else if(top.length>1)head='Dead even';else head=`${top[0].name} takes the round`;
const pts={};r.forEach(x=>{pts[x.i]=solo?(x.res.won?1:0):(x.res.score===best?(top.length>1?2:3):(x.res.won?1:0))});
if(!st.tallied){if(!solo&&top.length===1)st.wins[top[0].i]++;r.forEach(x=>tally.add(x.name,pts[x.i]));st.tallied=1}
const board=st.players.map((p,i)=>({p,w:st.wins[i]})).sort((a,b)=>b.w-a.w);
app.innerHTML=`<section class="panel center"><p class="mut">Round ${st.round} results</p><h2>${esc(head)}</h2>
<div class="scores">${r.sort((a,b)=>b.res.score-a.res.score).map(x=>`<div class="sc"><span>${esc(x.name)}</span><span class="mut">${esc(x.res.stat||'')}${pts[x.i]?` · +${pts[x.i]} party point${pts[x.i]>1?'s':''}`:''}</span></div>`).join('')}</div>
${solo?'':`<p class="mut">Rounds won</p><div class="scores">${board.map(x=>`<div class="sc"><span>${esc(x.p.name)}</span><b>${x.w}</b></div>`).join('')}</div>`}
<div class="btns"><button class="btn primary" id="again">Run it back</button><button class="btn alt" id="chg">Change players</button><a class="btn alt" href="board.html">Back to board</a></div></section>`;
$('#again').onclick=()=>{st.round++;st.order.push(st.order.shift());newRound()};
$('#chg').onclick=toSetup;scrollTo(0,0)}
NET.onTurn=m=>{const d=m&&m.data;if(!d||d.page!==PAGE||!following()||NET.busy||NET.seen[d.id])return;
const pl=d.player||{};if(!NET.me||String(pl.name||'').toLowerCase()!==NET.me.toLowerCase())return;
NET.seen[d.id]=1;NET.busy=true;fire();const p={name:String(pl.name),lvl:['easy','medium','expert'].includes(pl.lvl)?pl.lvl:'medium',ultra:!!pl.ultra};
app.innerHTML=`<section class="panel center"><p class="mut">Round ${+d.round||1}</p><h2>${esc(p.name)}, you're up</h2>${cfg.turnLine?`<p class="big">${esc(cfg.turnLine(p))}</p>`:''}<button class="btn primary" id="go">Go</button></section>`;
sfx.good();
$('#go').onclick=()=>{app.innerHTML=`<section><div class="meta"><span>${esc(lab(p))}</span><span class="left" id="hud"></span></div><div id="stage"></div><div id="bottom"></div></section>`;
cfg.play({stage:$('#stage'),bottom:$('#bottom'),hud:t=>{const h=$('#hud');if(h)h.textContent=t},player:p,lvl:p.lvl,ultra:!!(p.ultra&&p.lvl==='easy'),onKey},r=>{onKey(null);
const res={score:r.score,won:!!r.won,head:r.head||'',line:r.line||'',stat:r.stat||''};[0,1500,3000].forEach(t=>setTimeout(()=>net.emit('result',{id:d.id,res}),t));
r.won?setTimeout(sfx.win,150):setTimeout(sfx.lose,250);
$('#bottom').innerHTML=`<div class="res ${r.won?'win':'lose'}"><h2>${esc(r.head)}</h2>${r.line?`<p class="big">${esc(r.line)}</p>`:''}${r.stat?`<p class="mut">${esc(r.stat)}</p>`:''}<p class="mut">Sent to the big screen.</p></div>`;
setTimeout(()=>{NET.busy=false;fire()},4000)})}};
boot(st,toIntro)}

let ov=null,ovHtml='';
function overlay(){if(!document.getElementById('fstyle')){const y=document.createElement('style');y.id='fstyle';y.textContent='.follow{position:fixed;inset:0;z-index:50;background:rgba(13,58,46,.97);display:grid;place-items:center;padding:16px;overflow:auto}.follow .panel{max-width:520px;width:100%}';document.head.appendChild(y)}
const show=following()&&!NET.busy&&PAGE!==BOARD;
if(!show){if(ov){ov.remove();ov=null;ovHtml=''}return}
if(ov&&ov.contains(document.activeElement)&&document.activeElement.tagName==='INPUT')return;
const h=hostPeer(),now=h&&h.presence.bp.now?String(h.presence.bp.now):'';
let R={};try{R=JSON.parse(localStorage.getItem(RK))||{}}catch(e){}
const names=[...new Set([...(R.players||[]),...(R.teams||[])].map(x=>x&&x.name).filter(Boolean).map(String))];
const me=NET.me,meL=me.toLowerCase();
const html=`<div class="panel center"><p class="mut" style="margin:0">Following the host</p><h2 style="margin:6px 0">${esc(document.title)}</h2><p class="big">${esc(now||'Watch the big screen.')}</p>
<p style="font-weight:800;margin:10px 0 4px">Who's playing on this phone?</p>
<div class="seg" style="justify-content:center">${names.map(x=>`<button class="sg ${meL===x.toLowerCase()?'on':''}" data-me="${esc(x)}">${esc(x)}</button>`).join('')}<button class="sg ${me?'':'on'}" data-me="">Just watching</button></div>
<div style="display:flex;gap:8px;margin:8px 0"><input id="fme" maxlength="16" autocomplete="off" placeholder="Not listed? Type your name" aria-label="Your name" style="flex:1;font-size:17px;min-height:48px;border-radius:10px;border:0;padding:8px 12px;background:var(--ink,#fdf8ef);color:#0d2a22"><button class="btn" id="fmego" style="min-height:48px;padding:8px 16px">Save</button></div>
${me?`<p class="mut">This phone plays as ${esc(me)}. Your turn will pop up here.</p>`:'<p class="mut">Pick your name, and your turns will pop up here.</p>'}
${me&&!names.some(x=>x.toLowerCase()===meL)?'<p class="mut">Ask the host to add this exact name in the game.</p>':''}
<div class="btns"><button class="btn alt" id="fsolo">Play on my own</button></div></div>`;
if(!ov){ov=document.createElement('div');ov.className='follow';document.body.appendChild(ov)}
if(html===ovHtml)return;ovHtml=html;ov.innerHTML=html;
ov.querySelectorAll('[data-me]').forEach(b=>b.onclick=()=>net.setMe(b.dataset.me));
const fi=ov.querySelector('#fme'),save=()=>{const v=fi.value.trim();if(v){fi.blur();net.setMe(v)}};
ov.querySelector('#fmego').onclick=save;fi.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();save()}};
ov.querySelector('#fsolo').onclick=()=>net.stopFollowing()}
NET.ls.push(overlay);
(async()=>{const C=window.claude;if(!C||!C.use)return;
try{NET.db=await C.use('db')}catch(e){}
if(NET.db){try{NET.db.doc('party/tally').onSnapshot(sn=>{if(!sn.exists)return;const v=sn.data();if(v&&v.items){try{localStorage.setItem(TK,JSON.stringify(v.items))}catch(e){}fire()}},()=>{})}catch(e){}
try{NET.db.doc('party/cues').onSnapshot(sn=>{if(!sn.exists)return;const v=sn.data();if(v&&v.items){try{localStorage.setItem(CK,JSON.stringify(v.items))}catch(e){}const sel=$('#cuesel'),i=$('#cue'),t=v.items[PAGE];if(sel&&typeof t==='string'&&document.activeElement!==sel&&document.activeElement!==i){const k=t===''||TRACKS.includes(t);sel.value=k?t:'__other';if(i){i.hidden=k;if(!k)i.value=t}}}},()=>{})}catch(e){}
try{NET.db.doc('party/roster').onSnapshot(sn=>{if(!sn.exists)return;const v=sn.data();if(v){try{localStorage.setItem(RK,JSON.stringify(v))}catch(e){}fire()}},()=>{})}catch(e){}}
try{NET.room=await C.use('room')}catch(e){}
if(!NET.room)return;
if(!NET.now)NET.now=document.title;pres();
NET.room.onPeers(()=>{const h=hostPeer();if(h&&!NET.host&&!NET.solo&&!NET.busy){const pg=String(h.presence.bp.page||'');if(/^[a-z]+\.html$/.test(pg)&&pg!==PAGE){location.href=pg;return}}fire()},()=>{});
NET.room.on('turn',m=>{if(NET.onTurn)NET.onTurn(m)},()=>{});
NET.room.on('result',m=>{if(NET.onResult)NET.onResult(m)},()=>{});
fire()})();

return{cueBlock,cueBind,net,lab,roster,tally,$,esc,pick,tone,sfx,music,intro,setup,run,onKey,snap,boot,LEVELS,app,get muted(){return muted}}})();
