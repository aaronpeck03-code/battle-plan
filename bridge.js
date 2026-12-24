(()=>{
if(window.claude||window.parent===window)return;
const P=window.parent;let nid=0,peers=Object.freeze([]);
const waits={},peersCb=[],topicCb={},docCb={};
const post=m=>P.postMessage(Object.assign({bp:1},m),'*');
const snap=d=>Object.freeze({exists:d!=null,data:()=>d==null?undefined:JSON.parse(JSON.stringify(d)),metadata:Object.freeze({fromCache:false})});
addEventListener('message',e=>{if(e.source!==P)return;const m=e.data;if(!m||!m.bp)return;
if(m.ev==='peers'){peers=Object.freeze((m.peers||[]).map(p=>Object.freeze(Object.assign({},p,{presence:Object.freeze(p.presence||{})}))));
const ch={peers,joined:[],left:[],updated:[]};peersCb.forEach(f=>{try{f(ch)}catch(x){}})}
else if(m.ev==='msg'){(topicCb[m.topic]||[]).forEach(f=>{try{f({topic:m.topic,data:m.data,peer:m.from,by:null,isMe:!!m.mine,sameTab:!!m.mine,kind:'viewer',guest:false})}catch(x){}})}
else if(m.ev==='doc'){(docCb[m.path]||[]).forEach(f=>{try{f(snap(m.data))}catch(x){}})}
else if(m.ev==='reply'&&waits[m.id]){waits[m.id](m.ok);delete waits[m.id];if(m.ok&&(m.role==='host'||m.role==='join'))setTimeout(()=>{try{const want=m.role==='host';if(window.Party&&Party.net&&Party.net.host!==want)Party.net.setHost(want)}catch(x){}},0)}});
const ask=(op,extra)=>new Promise(r=>{const id=++nid;waits[id]=r;post(Object.assign({op,id},extra));setTimeout(()=>{if(waits[id]){delete waits[id];r(false)}},5000)});
const room=Object.freeze({presence:async patch=>{post({op:'presence',patch})},peers:()=>peers,
onPeers:f=>{peersCb.push(f);setTimeout(()=>{try{f({peers,joined:peers,left:[],updated:[]})}catch(x){}},0);return()=>{}},
emit:async(t,d)=>{post({op:'emit',topic:t,data:d})},on:(t,f)=>{(topicCb[t]=topicCb[t]||[]).push(f);return()=>{}},connected:()=>true});
const db=Object.freeze({doc:path=>({set:async data=>{post({op:'set',path,data})},onSnapshot:f=>{(docCb[path]=docCb[path]||[]).push(f);post({op:'sub',path});return()=>{}}})});
window.claude={use:async name=>{if(name!=='room'&&name!=='db')return null;const ok=await ask('use',{name});return ok?(name==='room'?room:db):null}};
})();
