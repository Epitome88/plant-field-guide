// ---------- team training (shared progress + supervisor sign-offs) ----------
const SK=DATA.skills,SKK={};SK.forEach(s=>SKK[s[0]]=s);
const TM={ok:false,ro:false,sup:false,id:null,db:null,user:null,mine:null,docs:{},sign:{},names:{},st:'Connecting…',loaded:false,err:''};
let tmTimer=null,tmBusy=false,tmAgain=false,tmLast='';
const tmAvg=q=>{const v=Object.values(q||{}).filter(r=>r&&r.n);return v.length?Math.round(v.reduce((a,r)=>a+r.b/r.n,0)/v.length*100):null;};
function tmPayload(){const q={};for(const[k,r] of Object.entries(ST.quiz||{}))if(PK[k]&&r&&r.n)q[k]={b:r.best,n:r.n,t:r.t||0};
  return {done:Object.keys(ST.done).filter(k=>ST.done[k]&&PK[k]),quiz:q,last:ST.last&&PK[ST.last]?ST.last:null};}
function tmPush(){if(!TM.ok||TM.ro)return;clearTimeout(tmTimer);tmTimer=setTimeout(tmWrite,1500);}
async function tmWrite(){if(!TM.ok||TM.ro)return;const p=tmPayload(),sig=JSON.stringify(p);if(sig===tmLast)return;
  if(tmBusy){tmAgain=true;return;}tmBusy=true;
  try{await TM.db.doc('team/'+TM.id).set(Object.assign({at:Date.now()},p));tmLast=sig;TM.st='Synced';TM.err='';}
  catch(e){if(e&&e.code==='invalid_argument'){TM.ro=true;TM.st='Read-only';TM.err='Your progress stays in this browser. Ask the owner for Contributor access to sync it.';}
    else if(e&&e.code==='quota_exceeded'){TM.st='Not synced';TM.err='The team database is full. Ask the owner to remove old trainees.';}
    else{TM.st='Not synced';TM.err='Could not reach the team database. It will retry on your next change.';}}
  tmBusy=false;tmPaint();if(tmAgain){tmAgain=false;tmWrite();}}
function tmMerge(d){if(!d)return false;let ch=false;
  (Array.isArray(d.done)?d.done:[]).forEach(k=>{if(PK[k]&&!ST.done[k]){ST.done[k]=true;ch=true;}});
  for(const[k,r] of Object.entries(d.quiz||{})){if(!PK[k]||!r||!r.n)continue;const c=ST.quiz[k];
    if(!c){ST.quiz[k]={best:r.b,last:r.b,n:r.n,t:r.t||0};ch=true;}else if(r.b>c.best&&r.n===c.n){c.best=r.b;ch=true;}}
  return ch;}
function tmPaint(){if(curKey==='team')teamV();const s=document.getElementById('tmst');if(s)s.textContent=TM.st;}
async function tmNames(ids){ids=ids.filter(i=>i&&!(i in TM.names));if(!ids.length||!TM.user||!TM.user.profiles)return;
  try{const ps=await TM.user.profiles(ids);ids.forEach(i=>TM.names[i]=(ps&&ps[i]&&ps[i].name)||'');tmPaint();}catch(e){}}
const tmName=i=>i===TM.id?'You':(TM.names[i]||'Trainee '+String(i).slice(-4));
async function teamInit(){
  try{if(typeof claude==='undefined'||!claude.use){TM.st='Offline';TM.loaded=true;return tmPaint();}
    const [db,user]=await Promise.all([claude.use('db'),claude.use('user')]);
    if(!db||!user){TM.st='Not available here';TM.loaded=true;return tmPaint();}
    TM.db=db;TM.user=user;TM.id=await user.id();
    if(!TM.id){TM.st='Not signed in';TM.loaded=true;return tmPaint();}
    TM.sup=!!(await user.canEdit());const cw=user.can?await user.can('data.write'):null;
    if(cw===false){TM.ro=true;TM.st='Read-only';TM.err='You have view-only access, so progress stays in this browser. Ask the owner for Contributor access to sync it.';}
    TM.ok=true;
    const to=setTimeout(()=>{if(!TM.loaded){TM.st='Waiting for the team database…';tmPaint();}},10000);
    const mine=await db.doc('team/'+TM.id).get();clearTimeout(to);
    if(mine.exists){TM.mine=mine.data();if(tmMerge(TM.mine)){save(true);side(curKey);}}
    TM.loaded=true;if(!TM.ro)TM.st='Synced';tmPush();
    const sig=s=>{const o={};s.docs.forEach(d=>{const v=d.data();if(v&&SKK[v.skill])o[d.id]=v;});TM.sign=o;tmNames(Object.values(o).map(v=>v.by));tmPaint();};
    if(TM.sup){
      db.collection('team').onSnapshot(s=>{const o={};s.docs.forEach(d=>o[d.id]=d.data());TM.docs=o;tmNames(Object.keys(o));tmPaint();},()=>{});
      db.collection('signoffs').onSnapshot(sig,()=>{});
    }else db.collection('signoffs').where('trainee','==',TM.id).onSnapshot(sig,()=>{});
    tmPaint();
  }catch(e){TM.st='Not available here';TM.loaded=true;tmPaint();}}
const tmSigned=(t,k)=>TM.sign[t+'__'+k];
function tmSkillRow(t,s,sup){const so=tmSigned(t,s[0]),p=PK[s[3]];
  return `<div class="sk ${so?'ok':''}"><div class="skt"><b>${esc(s[1])}</b><span class="note">${esc(s[4])} · <a href="${href(s[3])}">${p?esc(p.g.toUpperCase()+p.num+' '+p.title):''}</a></span><p class="note" style="margin:4px 0 0">${esc(s[2])}</p>${so?`<p class="sgn">${ico.check} Signed off by ${esc(tmName(so.by))} · ${new Date(so.at).toLocaleDateString()}${so.note?' · “'+esc(so.note)+'”':''}</p>`:''}</div>${sup?(so?`<button class="btn" type="button" data-un="${esc(s[0])}">Revoke</button>`:`<button class="btn pri" type="button" data-sg="${esc(s[0])}">Sign off</button>`):(so?'':'<span class="pill">Not yet</span>')}</div>`;}
function tmGuideBars(done){return GK.map(g=>{const ps=gp(g),d=ps.filter(p=>done.has(p.k)).length;return `<div class="tmg" style="--c:${GUIDES[g].c}"><span>${GUIDES[g].short}</span><div class="bar"><i style="width:${(d/ps.length*100).toFixed(0)}%"></i></div><span class="note">${d}/${ps.length}</span></div>`;}).join('');}
let tmSel=null;
function teamV(){
  if(!TM.ok){M.innerHTML=`<div class="view stack"><div><div class="eyebrow">Team training</div><h1>Team training</h1><p class="lede">Shared progress for a crew: each trainee's done pages and check scores sync to one place, and supervisors sign off practical skills.</p></div><section class="card"><h2>${TM.loaded?'Not available in this view':'Connecting…'}</h2><p>Team training works when the guide is opened on claude.ai while signed in, and shared with the team. Trainees need <b>Contributor</b> access so their progress can sync. Supervisors need <b>Editor</b> access to see the team table and sign off skills.</p><p class="note">Everything else in the guide still works here, with progress kept in this browser.</p></section><section class="card"><h2>Skills that get signed off</h2><div class="sks">${SK.map(s=>tmSkillRow('',s,false)).join('')}</div></section></div>`;return;}
  const done=new Set(Object.keys(ST.done).filter(k=>ST.done[k])),avg=tmAvg(tmPayload().quiz),nSign=SK.filter(s=>tmSigned(TM.id,s[0])).length;
  let h=`<div class="view stack"><div><div class="eyebrow">Team training</div><h1>Team training</h1><p class="lede">Your done pages and page-check scores sync to the team. Supervisors sign off the practical skills below after watching you do them on real equipment.</p></div>`;
  h+=`<section class="card"><h2>My training</h2><p class="note">Sync: <b id="tmst">${esc(TM.st)}</b>${TM.err?' — '+esc(TM.err):''}</p><div class="tmstat"><div><b>${done.size}</b><span class="note">pages done</span></div><div><b>${avg==null?'–':avg+'%'}</b><span class="note">average check</span></div><div><b>${nSign}/${SK.length}</b><span class="note">skills signed off</span></div></div>${tmGuideBars(done)}</section>`;
  if(TM.sup){const rows=Object.entries(TM.docs).sort((a,b)=>(b[1].at||0)-(a[1].at||0));
    h+=`<section class="card"><h2>Team</h2>${rows.length?`<div class="tbl"><table><thead><tr><th>Trainee</th><th>Pages</th><th>Avg check</th><th>Sign-offs</th><th>Last active</th></tr></thead><tbody>${rows.map(([id,d])=>{const a=tmAvg(d.quiz),n=SK.filter(s=>tmSigned(id,s[0])).length;return `<tr class="${tmSel===id?'sel':''}"><td><button class="lk" type="button" data-tr="${esc(id)}">${esc(tmName(id))}</button></td><td>${(d.done||[]).length}</td><td>${a==null?'–':a+'%'}</td><td>${n}/${SK.length}</td><td>${d.at?new Date(d.at).toLocaleDateString():'–'}</td></tr>`;}).join('')}</tbody></table></div>`:'<p class="empty">No trainees have synced yet. Share the guide with your crew as Contributors; each person shows up here after they open it.</p>'}</section>`;
    if(tmSel&&TM.docs[tmSel]){const d=TM.docs[tmSel],dn=new Set(d.done||[]),weak=Object.entries(d.quiz||{}).filter(([k,r])=>PK[k]&&r.n).sort((a,b)=>a[1].b/a[1].n-b[1].b/b[1].n).slice(0,5);
      h+=`<section class="card" id="tmdet"><h2>${esc(tmName(tmSel))}</h2>${tmGuideBars(dn)}<h3>Weakest page checks</h3>${weak.length?`<div class="list">${weak.map(([k,r])=>pItem(PK[k],'Best '+r.b+'/'+r.n)).join('')}</div>`:'<p class="empty">No page checks taken yet.</p>'}<h3>Practical skills</h3><label class="note" for="tmnote">Note to attach to a sign-off (optional)</label><input id="tmnote" class="tmin" maxlength="160" placeholder="e.g. Pump P-101, laser, within 0.002 in"><div class="sks">${SK.map(s=>tmSkillRow(tmSel,s,true)).join('')}</div></section>`;}
  }
  h+=`<section class="card"><h2>My practical skills</h2><div class="sks">${SK.map(s=>tmSkillRow(TM.id,s,false)).join('')}</div></section>`;
  if(TM.sup)h+=`<section class="card"><h2>Sharing this with a crew</h2><p class="note">Share the guide from the claude.ai share menu. Give trainees <b>Contributor</b> so their progress syncs. Give supervisors <b>Editor</b> so they see this table and can sign off. Viewers can read the guide but their progress stays in their own browser. Sign-offs are visible to everyone on the team.</p></section>`;
  M.innerHTML=h+'</div>';
  M.querySelectorAll('[data-tr]').forEach(b=>b.addEventListener('click',()=>{tmSel=b.dataset.tr;teamV();const d=document.getElementById('tmdet');if(d)d.scrollIntoView({behavior:'smooth'});}));
  M.querySelectorAll('[data-sg]').forEach(b=>b.addEventListener('click',async()=>{const t=tmSel,k=b.dataset.sg,n=(document.getElementById('tmnote')||{}).value||'';b.disabled=true;
    try{await TM.db.doc('signoffs/'+t+'__'+k).set({trainee:t,skill:k,by:TM.id,at:Date.now(),note:n.slice(0,160)});toast('Signed off');}catch(e){b.disabled=false;toast(e&&e.code==='invalid_argument'?'Only Editors can sign off':'Could not save. Try again.');}}));
  M.querySelectorAll('[data-un]').forEach(b=>b.addEventListener('click',async()=>{if(!confirm('Revoke this sign-off?'))return;b.disabled=true;
    try{await TM.db.doc('signoffs/'+tmSel+'__'+b.dataset.un).delete();toast('Sign-off revoked');}catch(e){b.disabled=false;toast('Could not revoke');}}));
}
