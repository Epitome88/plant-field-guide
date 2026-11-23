// ================= site notes, evidence sign-offs, print/offline, role tracks =================
const ROLES=DATA.roles;
const SITE={};let sitePlant='';let siteEdit=null;let tmAssess=null;let tmRevoke=null;
const DAY=864e5;
function siteSub(){try{TM.db.collection('site').onSnapshot(s=>{for(const k in SITE)delete SITE[k];s.docs.forEach(d=>{const v=d.data();if(d.id==='_plant')sitePlant=(v&&v.name)||'';else if(PK[d.id])SITE[d.id]=v;});paintSite();},()=>{});}catch(e){}}
const canEdit=()=>TM.ok&&TM.sup;
const plantName=()=>sitePlant||'our site';
function paintSite(){if(PK[curKey]){const el=$('siteCard');if(el&&!siteEdit){el.outerHTML=siteCard(curKey);wireSite(curKey);}}else if(curKey==='site')siteV();}
function siteCard(k){const s=SITE[k];
  if(!s&&!canEdit())return `<section class="card" id="siteCard" hidden></section>`;
  if(siteEdit===k)return siteForm(k);
  let h=`<section class="card stack" id="siteCard"><div class="row" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><h3 style="margin:0">At ${esc(plantName())}${s&&s.local?': '+esc(s.local):''}</h3>${canEdit()?`<button class="btn noprint" type="button" id="sEdit" style="margin-left:auto">${s?'Edit site notes':'Add site notes'}</button>`:''}</div>`;
  if(!s)return h+`<p class="note" style="margin:0">No site notes yet. Add your own tag numbers, procedures, specs and photos so this page matches the equipment on your floor.</p></section>`;
  if(s.notes)h+=s.notes.split(/\n{2,}/).map(p=>`<p style="margin:0">${esc(p).replace(/\n/g,'<br>')}</p>`).join('');
  if(s.specs&&s.specs.length)h+=`<table class="stbl">${s.specs.map(r=>`<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join('')}</table>`;
  if(s.steps&&s.steps.length)h+=`<div><b>Site procedure</b><ol style="margin:4px 0 0;padding-left:1.4em">${s.steps.map(x=>`<li>${esc(x)}</li>`).join('')}</ol></div>`;
  if(s.refs)h+=`<p class="note" style="margin:0">References: ${esc(s.refs)}</p>`;
  if(s.photos&&s.photos.length)h+=`<div class="sph">${s.photos.map(p=>`<figure><img src="${esc(p.url)}" alt="${esc(p.cap||'Site photo')}" loading="lazy"><figcaption>${esc(p.cap||'')}</figcaption></figure>`).join('')}</div>`;
  h+=`<p class="note" style="margin:0">Updated ${new Date(s.at).toLocaleDateString()} by ${esc(tmName(s.by))}</p></section>`;return h;}
function siteForm(k){const s0=SITE[k]||{},dr=siteEdit&&siteEdit.d;const s=dr?Object.assign({},s0,dr):s0;const ph=(siteEdit&&siteEdit.photos)||s.photos||[];
  return `<section class="card stack" id="siteCard"><h3 style="margin:0">Site notes for ${esc(PK[k].title)}</h3>
  <label class="fl">Local name or tags<input id="sfL" class="tmin" maxlength="120" value="${esc(s.local||'')}" placeholder="e.g. P-210 and P-211, Line 2 feed pumps"></label>
  <label class="fl">Notes<textarea id="sfN" class="tmin" rows="4" maxlength="3000" placeholder="What's different about ours, known problems, who to call">${esc(s.notes||'')}</textarea></label>
  <label class="fl">Key specs, one per line as label: value<textarea id="sfS" class="tmin" rows="3" maxlength="2000" placeholder="Bearing: 6311-C3&#10;Seal: Type 1 cartridge, Plan 11">${esc((s.specs||[]).map(r=>r[0]+': '+r[1]).join('\n'))}</textarea></label>
  <label class="fl">Site procedure, one step per line<textarea id="sfP" class="tmin" rows="4" maxlength="3000">${esc((s.steps||[]).join('\n'))}</textarea></label>
  <label class="fl">Document references (procedures, WPS, drawings)<input id="sfR" class="tmin" maxlength="300" value="${esc(s.refs||'')}"></label>
  <div><b>Photos</b><div class="sph" id="sfPh">${ph.map((p,i)=>`<figure><img src="${esc(p.url)}" alt=""><input class="tmin" data-cap="${i}" maxlength="120" value="${esc(p.cap||'')}" placeholder="Caption"><button class="btn" type="button" data-rm="${i}">Remove</button></figure>`).join('')}</div>
  ${TM.assets?`<label class="btn" style="display:inline-flex;margin-top:6px">Add photo<input type="file" id="sfF" accept="image/*" capture="environment" hidden></label><span class="note" id="sfFst"></span>`:'<p class="note">Photo upload is available to Editors.</p>'}</div>
  <div class="row" style="display:flex;gap:8px"><button class="btn pri" type="button" id="sfSave">Save</button><button class="btn" type="button" id="sfCancel">Cancel</button></div></section>`;}
function shrink(file){return new Promise((res,rej)=>{const img=new Image(),u=URL.createObjectURL(file);img.onload=()=>{const m=1600,r=Math.min(1,m/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*r);c.height=Math.round(img.height*r);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?res(b):rej(new Error('encode')),'image/jpeg',0.82);};img.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('read'));};img.src=u;});}
async function upPhoto(file,st){if(!TM.assets)throw new Error('no assets');st&&(st.textContent='Uploading…');const b=await shrink(file);const r=await TM.assets.upload(b);st&&(st.textContent='');return {id:r.id,url:r.url||('/_blob/'+r.id),cap:''};}
function wireSite(k){const e=$('sEdit');if(e)e.addEventListener('click',()=>{siteEdit={k,photos:(SITE[k]&&SITE[k].photos||[]).slice()};const el=$('siteCard');el.outerHTML=siteForm(k);wireSite(k);});
  if(!$('sfSave'))return;const ph=siteEdit.photos;
  const keepCaps=()=>{$('siteCard').querySelectorAll('[data-cap]').forEach(i=>{ph[+i.dataset.cap].cap=i.value.slice(0,120);});const sp=v=>v.split('\n').map(x=>x.trim()).filter(Boolean);siteEdit.d={local:$('sfL').value,notes:$('sfN').value,specs:sp($('sfS').value).map(l=>{const i=l.indexOf(':');return i>0?[l.slice(0,i).trim(),l.slice(i+1).trim()]:[l,'']}),steps:sp($('sfP').value),refs:$('sfR').value};};
  const re=()=>{keepCaps();$('siteCard').outerHTML=siteForm(k);wireSite(k);};
  $('siteCard').querySelectorAll('[data-rm]').forEach(b=>b.addEventListener('click',()=>{keepCaps();const p=ph.splice(+b.dataset.rm,1)[0];if(p&&TM.assets)TM.assets.delete(p.id).catch(()=>{});re();}));
  const f=$('sfF');if(f)f.addEventListener('change',async()=>{const fl=f.files[0];if(!fl)return;keepCaps();try{ph.push(await upPhoto(fl,$('sfFst')));re();}catch(err){$('sfFst').textContent='Upload failed. Try a smaller photo.';}});
  $('sfCancel').addEventListener('click',()=>{siteEdit=null;$('siteCard').outerHTML=siteCard(k);wireSite(k);});
  $('sfSave').addEventListener('click',async()=>{keepCaps();const lines=v=>v.split('\n').map(x=>x.trim()).filter(Boolean);
    const doc={local:$('sfL').value.trim(),notes:$('sfN').value.trim(),specs:lines($('sfS').value).map(l=>{const i=l.indexOf(':');return i>0?[l.slice(0,i).trim(),l.slice(i+1).trim()]:[l,'']}).slice(0,40),steps:lines($('sfP').value).slice(0,40),refs:$('sfR').value.trim(),photos:ph.slice(0,12),by:TM.id,at:Date.now()};
    const b=$('sfSave');b.disabled=true;try{await TM.db.doc('site/'+k).set(doc);siteEdit=null;SITE[k]=doc;$('siteCard').outerHTML=siteCard(k);wireSite(k);toast('Site notes saved');}catch(err){b.disabled=false;toast(err&&err.code==='invalid_argument'?'Only Editors can change site notes':'Could not save. Try again.');}});}
function siteV(){const ks=Object.keys(SITE).filter(k=>PK[k]).sort((a,b)=>PK[a].i-PK[b].i);
  let h=`<div class="view stack"><div><div class="eyebrow">Your site</div><h1>Site notes</h1><p class="lede">Pages your supervisors have tied to your own equipment: local tags, procedures, specs and photos. Open a page to see its notes under the drawing.</p></div>`;
  if(!TM.ok)h+=`<section class="card"><p>Site notes are stored with the shared guide. Open it on claude.ai while signed in to see them.</p></section>`;
  if(canEdit())h+=`<section class="card stack"><h3 style="margin:0">Site name</h3><div class="row" style="display:flex;gap:8px"><input id="spN" class="tmin" style="margin:0" maxlength="80" value="${esc(sitePlant)}" placeholder="e.g. Omaha Plant 2"><button class="btn" type="button" id="spS">Save</button></div><p class="note" style="margin:0">To add notes to a page, open it and use “Add site notes” under the drawing.</p></section>`;
  h+=`<section class="card"><h2>${ks.length} page${ks.length===1?'':'s'} with site notes</h2>${ks.length?`<div class="list">${ks.map(k=>pItem(PK[k],SITE[k].local||'')).join('')}</div>`:'<p class="empty">None yet.</p>'}</section></div>`;
  M.innerHTML=h;const b=$('spS');if(b)b.addEventListener('click',async()=>{try{await TM.db.doc('site/_plant').set({name:$('spN').value.trim().slice(0,80)});toast('Saved');}catch(e){toast('Could not save');}});}
// ---------- evidence sign-offs ----------
const tmSigned=(t,k)=>TM.sign[t+'__'+k];
function soState(so){if(!so)return 'none';if(so.status==='practice')return 'practice';const exp=so.exp||(so.at+((SKK[so.skill]&&SKK[so.skill][6])||24)*30.4*DAY);if(Date.now()>exp)return 'expired';if(exp-Date.now()<30*DAY)return 'due';return 'valid';}
const soExp=so=>so.exp||(so.at+((SKK[so.skill]&&SKK[so.skill][6])||24)*30.4*DAY);
const SOL={none:['Not yet','pill'],practice:['Needs practice','pill warn'],valid:['Signed off','pill okp'],due:['Due for recert','pill warn'],expired:['Expired','pill bad']};
const isValid=so=>{const s=soState(so);return s==='valid'||s==='due';};
function tmSkillRow(t,s,sup){const so=tmSigned(t,s[0]),p=PK[s[3]],st=soState(so),[lab,cls]=SOL[st];
  let h=`<div class="sk ${isValid(so)?'ok':''}" id="sk-${s[0]}"><div class="skt"><b>${esc(s[1])}</b><span class="note">${esc(s[4])} · <a href="${href(s[3])}">${p?esc(p.g.toUpperCase()+p.num+' '+p.title):''}</a> · recert ${s[6]} mo</span>`;
  if(!sup)h+=`<p class="note" style="margin:4px 0 0">${esc(s[2])}</p>`;
  if(so){h+=`<p class="sgn">${st==='practice'?'':ico.check} ${st==='practice'?'Assessed':'Signed off'} by ${esc(tmName(so.by))} · ${new Date(so.at).toLocaleDateString()}${so.equip?' · '+esc(so.equip):''}${st!=='practice'?' · valid to '+new Date(soExp(so)).toLocaleDateString():''}</p>`;
    if(so.steps&&s[5])h+=`<p class="note" style="margin:2px 0 0">${s[5].filter((x,i)=>so.steps[i]).length}/${s[5].length} steps observed${so.note?' · “'+esc(so.note)+'”':''}</p>`;else if(so.note)h+=`<p class="note" style="margin:2px 0 0">“${esc(so.note)}”</p>`;
    if(so.photo)h+=`<img class="soph" src="${esc(so.photo.url)}" alt="Evidence photo">`;}
  h+=`</div><div class="skb"><span class="${cls}">${lab}</span>`;
  if(sup){h+=`<button class="btn pri" type="button" data-as="${esc(s[0])}">${so?'Re-assess':'Assess'}</button>`;if(so)h+=tmRevoke===s[0]?`<button class="btn" type="button" data-un="${esc(s[0])}" style="border-color:#C8362A">Confirm revoke</button>`:`<button class="btn" type="button" data-unq="${esc(s[0])}">Revoke</button>`;}
  h+='</div></div>';
  if(sup&&tmAssess&&tmAssess.k===s[0])h+=assessForm(s);
  return h;}
function assessForm(s){const a=tmAssess;return `<div class="card stack asf" id="asf"><b>Assess: ${esc(s[1])}</b><p class="note" style="margin:0">Tick each step you watched them do on real equipment.</p>
  ${s[5].map((x,i)=>`<label class="ck"><input type="checkbox" data-st="${i}" ${a.steps[i]?'checked':''}> ${esc(x)}</label>`).join('')}
  <label class="fl">Equipment or job<input id="asE" class="tmin" maxlength="100" value="${esc(a.equip)}" placeholder="e.g. P-210, WO 48213"></label>
  <label class="fl">Note<input id="asN" class="tmin" maxlength="200" value="${esc(a.note)}"></label>
  <label class="fl">Recertify after<select id="asM" class="tmin">${[6,12,24,36].map(m=>`<option value="${m}" ${m===a.months?'selected':''}>${m} months</option>`).join('')}</select></label>
  <div>${a.photo?`<img class="soph" src="${esc(a.photo.url)}" alt="Evidence photo"> `:''}${TM.assets?`<label class="btn" style="display:inline-flex">${a.photo?'Replace photo':'Add evidence photo'}<input type="file" id="asF" accept="image/*" capture="environment" hidden></label> <span class="note" id="asFst"></span>`:''}</div>
  <div class="row" style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn pri" type="button" id="asOk" ${a.steps.every(Boolean)?'':'disabled'}>Sign off</button><button class="btn" type="button" id="asPr">Not yet: needs practice</button><button class="btn" type="button" id="asX">Cancel</button></div>
  ${a.steps.every(Boolean)?'':'<p class="note" style="margin:0">Sign-off needs every step observed.</p>'}</div>`;}
function wireAssess(){const f=$('asf');if(!f)return;const a=tmAssess;const s=SKK[a.k];
  const grab=()=>{a.equip=$('asE').value;a.note=$('asN').value;a.months=+$('asM').value;};
  f.querySelectorAll('[data-st]').forEach(c=>c.addEventListener('change',()=>{grab();a.steps[+c.dataset.st]=c.checked;teamV();}));
  const fi=$('asF');if(fi)fi.addEventListener('change',async()=>{const fl=fi.files[0];if(!fl)return;grab();try{a.photo=await upPhoto(fl,$('asFst'));teamV();}catch(e){$('asFst').textContent='Upload failed.';}});
  const put=async status=>{grab();const at=Date.now();const doc={trainee:a.t,skill:a.k,by:TM.id,at,status,steps:a.steps.slice(),equip:a.equip.slice(0,100),note:a.note.slice(0,200),photo:a.photo||null,months:a.months,exp:status==='ok'?at+a.months*30.4*DAY:null};
    try{await TM.db.doc('signoffs/'+a.t+'__'+a.k).set(doc);TM.sign[a.t+'__'+a.k]=doc;tmAssess=null;toast(status==='ok'?'Signed off':'Recorded: needs practice');teamV();}catch(e){toast(e&&e.code==='invalid_argument'?'Only Editors can sign off':'Could not save. Try again.');}};
  $('asOk').addEventListener('click',()=>put('ok'));$('asPr').addEventListener('click',()=>put('practice'));$('asX').addEventListener('click',()=>{tmAssess=null;teamV();});}
function tmGuideBars(done){return GK.map(g=>{const ps=gp(g),d=ps.filter(p=>done.has(p.k)).length;return `<div class="tmg" style="--c:${GUIDES[g].c}"><span>${GUIDES[g].short}</span><div class="bar"><i style="width:${(d/ps.length*100).toFixed(0)}%"></i></div><span class="note">${d}/${ps.length}</span></div>`;}).join('');}
const trackPct=(ri,done)=>{if(ri==null||!ROLES[ri])return null;const ks=ROLES[ri][2].flatMap(l=>l[1]);return Math.round(ks.filter(k=>done.has(k)).length/ks.length*100);};
const roleIdx=n=>{const i=ROLES.findIndex(r=>r[0]===n);return i<0?null:i;};
let tmSel=null;
function teamV(){
  if(!TM.ok){M.innerHTML=`<div class="view stack"><div><div class="eyebrow">Team training</div><h1>Team training</h1><p class="lede">Shared progress for a crew: each trainee's done pages and check scores sync to one place, and supervisors assess and sign off practical skills with evidence.</p></div><section class="card"><h2>${TM.loaded?'Not available in this view':'Connecting…'}</h2><p>Team training works when the guide is opened on claude.ai while signed in, and shared with the team. Trainees need <b>Contributor</b> access so their progress can sync. Supervisors need <b>Editor</b> access to see the team table and sign off skills.</p><p class="note">Everything else in the guide still works here, with progress kept in this browser.</p></section><section class="card"><h2>Skills that get signed off</h2><div class="sks">${SK.map(s=>tmSkillRow('',s,false)).join('')}</div></section></div>`;return;}
  const done=new Set(Object.keys(ST.done).filter(k=>ST.done[k])),avg=tmAvg(tmPayload().quiz),nSign=SK.filter(s=>isValid(tmSigned(TM.id,s[0]))).length;
  let h=`<div class="view stack"><div><div class="eyebrow">Team training</div><h1>Team training</h1><p class="lede">Your done pages and page-check scores sync to the team. Supervisors assess the practical skills below on real equipment, step by step, and sign-offs expire when they're due for recertification.</p></div>`;
  h+=`<section class="card"><h2>My training</h2><p class="note">Sync: <b id="tmst">${esc(TM.st)}</b>${TM.err?' — '+esc(TM.err):''}</p><div class="tmstat"><div><b>${done.size}</b><span class="note">pages done</span></div><div><b>${avg==null?'–':avg+'%'}</b><span class="note">average check</span></div><div><b>${nSign}/${SK.length}</b><span class="note">skills current</span></div></div>${tmGuideBars(done)}<p style="margin:8px 0 0"><a class="btn" href="#/record/${encodeURIComponent(TM.id)}">My training record</a> <a class="btn" href="#/track">My track${ST.role?': '+esc(ST.role):''}</a></p></section>`;
  if(TM.sup){const rows=Object.entries(TM.docs).sort((a,b)=>(b[1].at||0)-(a[1].at||0));
    h+=`<section class="card"><h2>Team</h2>${rows.length?`<div class="tbl"><table><thead><tr><th>Trainee</th><th>Role</th><th>Track</th><th>Avg check</th><th>Skills</th><th>Due / expired</th><th>Last active</th></tr></thead><tbody>${rows.map(([id,d])=>{const a=tmAvg(d.quiz),dn=new Set(d.done||[]),ri=roleIdx(d.role),tp=trackPct(ri,dn),n=SK.filter(s=>isValid(tmSigned(id,s[0]))).length,bad=SK.filter(s=>['due','expired'].includes(soState(tmSigned(id,s[0])))).length;
      return `<tr class="${tmSel===id?'sel':''}"><td><button class="lk" type="button" data-tr="${esc(id)}">${esc(tmName(id))}</button></td><td>${esc(d.role||'–')}</td><td>${tp==null?'–':tp+'%'}</td><td>${a==null?'–':a+'%'}</td><td>${n}/${SK.length}</td><td>${bad?`<span class="pill warn">${bad}</span>`:'–'}</td><td>${d.at?new Date(d.at).toLocaleDateString():'–'}</td></tr>`;}).join('')}</tbody></table></div>`:'<p class="empty">No trainees have synced yet. Share the guide with your crew as Contributors; each person shows up here after they open it.</p>'}</section>`;
    if(tmSel&&TM.docs[tmSel]){const d=TM.docs[tmSel],dn=new Set(d.done||[]),weak=Object.entries(d.quiz||{}).filter(([k,r])=>PK[k]&&r.n).sort((a,b)=>a[1].b/a[1].n-b[1].b/b[1].n).slice(0,5);const ri=roleIdx(d.role);
      const sks=ri==null?SK:SK.slice().sort((x,y)=>{const inR=s=>ROLES[ri][2].some(l=>l[2].includes(s[0]))?0:1;return inR(x)-inR(y);});
      h+=`<section class="card" id="tmdet"><h2>${esc(tmName(tmSel))}</h2><p class="note">${d.role?'Track: '+esc(d.role)+' · '+trackPct(ri,dn)+'% of track pages done':'No role chosen yet'} · <a href="#/record/${encodeURIComponent(tmSel)}">Training record</a></p>${tmGuideBars(dn)}<h3>Weakest page checks</h3>${weak.length?`<div class="list">${weak.map(([k,r])=>pItem(PK[k],'Best '+r.b+'/'+r.n)).join('')}</div>`:'<p class="empty">No page checks taken yet.</p>'}<h3>Practical skills${ri!=null?' (track skills first)':''}</h3><div class="sks">${sks.map(s=>tmSkillRow(tmSel,s,true)).join('')}</div></section>`;}
  }
  h+=`<section class="card"><h2>My practical skills</h2><div class="sks">${SK.map(s=>tmSkillRow(TM.id,s,false)).join('')}</div></section>`;
  if(TM.sup)h+=`<section class="card"><h2>Sharing this with a crew</h2><p class="note">Share the guide from the claude.ai share menu. Give trainees <b>Contributor</b> so their progress syncs. Give supervisors <b>Editor</b> so they see this table, assess skills, upload evidence photos and write site notes. Sign-offs and site notes are visible to everyone on the team.</p></section>`;
  M.innerHTML=h+'</div>';
  M.querySelectorAll('[data-tr]').forEach(b=>b.addEventListener('click',()=>{tmSel=b.dataset.tr;tmAssess=null;teamV();const d=document.getElementById('tmdet');if(d)d.scrollIntoView({behavior:'smooth'});}));
  M.querySelectorAll('[data-as]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.as,s=SKK[k],so=tmSigned(tmSel,k);tmAssess={t:tmSel,k,steps:s[5].map(()=>false),equip:'',note:'',months:s[6],photo:null};if(so&&so.status==='practice'&&so.steps)tmAssess.steps=s[5].map((x,i)=>!!so.steps[i]);teamV();const f=$('asf');if(f)f.scrollIntoView({block:'center'});}));
  M.querySelectorAll('[data-unq]').forEach(b=>b.addEventListener('click',()=>{tmRevoke=b.dataset.unq;teamV();}));
  M.querySelectorAll('[data-un]').forEach(b=>b.addEventListener('click',async()=>{b.disabled=true;
    try{await TM.db.doc('signoffs/'+tmSel+'__'+b.dataset.un).delete();delete TM.sign[tmSel+'__'+b.dataset.un];tmRevoke=null;toast('Sign-off revoked');teamV();}catch(e){b.disabled=false;toast('Could not revoke');}}));
  wireAssess();
}
// ---------- training record (printable) ----------
function recordV(id){const me=id===TM.id;const d=me?Object.assign({},TM.docs[id]||{},tmPayload(),{role:ST.role}):TM.docs[id];
  if(!TM.ok||(!me&&!TM.sup)||!d){M.innerHTML=`<div class="view stack"><h1>Training record</h1><section class="card"><p>${TM.ok?'Only supervisors can see other people\'s records.':'Training records need the shared guide opened on claude.ai while signed in.'}</p></section></div>`;return;}
  const dn=new Set(d.done||[]),ri=roleIdx(d.role);
  let h=`<div class="view stack rec"><div class="row noprint" style="display:flex;gap:8px"><button class="btn pri" type="button" id="rPr">Print or save as PDF</button><a class="btn" href="#/team">Back to team</a></div>
  <div><div class="eyebrow">Training record · ${esc(plantName())}</div><h1>${esc(tmName(id)==='You'?'My training record':tmName(id))}</h1><p class="note">Printed ${new Date().toLocaleDateString()} · ${dn.size} of ${PAGES.length} guide pages done${d.role?' · Track: '+esc(d.role)+' ('+trackPct(ri,dn)+'%)':''}</p></div>`;
  if(ri!=null)h+=`<section class="card"><h2>Track progress</h2><table class="stbl">${ROLES[ri][2].map(l=>{const t=l[1].filter(k=>dn.has(k)).length;return `<tr><td>${l[0]}</td><td>${t} of ${l[1].length} pages · skills ${l[2].filter(k=>isValid(tmSigned(id,k))).length} of ${l[2].length}</td></tr>`;}).join('')}</table></section>`;
  h+=`<section class="card"><h2>Practical skills</h2><table class="stbl rt"><thead><tr><th>Skill</th><th>Status</th><th>Assessed</th><th>Assessor</th><th>Equipment / job</th><th>Steps</th><th>Valid to</th></tr></thead><tbody>${SK.map(s=>{const so=tmSigned(id,s[0]),st=soState(so);return `<tr><td>${esc(s[1])}</td><td>${SOL[st][0]}</td><td>${so?new Date(so.at).toLocaleDateString():''}</td><td>${so?esc(tmName(so.by)):''}</td><td>${so?esc(so.equip||''):''}</td><td>${so&&so.steps?so.steps.filter(Boolean).length+'/'+s[5].length:''}</td><td>${so&&so.status!=='practice'?new Date(soExp(so)).toLocaleDateString():''}</td></tr>`;}).join('')}</tbody></table></section>`;
  const ev=SK.map(s=>[s,tmSigned(id,s[0])]).filter(([s,so])=>so&&(so.photo||so.note));
  if(ev.length)h+=`<section class="card"><h2>Evidence</h2><div class="evg">${ev.map(([s,so])=>`<div class="ev"><b>${esc(s[1])}</b>${so.photo?`<img src="${esc(so.photo.url)}" alt="">`:''}<p class="note" style="margin:0">${esc(so.note||'')}</p></div>`).join('')}</div></section>`;
  h+=`<section class="card"><h2>Pages completed</h2><p class="note" style="column-width:16em">${PAGES.filter(p=>dn.has(p.k)).map(p=>esc(p.g.toUpperCase()+p.num+' '+p.title)).join('<br>')||'None yet'}</p></section><p class="note">Trainee signature ____________________ Supervisor signature ____________________ Date __________</p></div>`;
  M.innerHTML=h;$('rPr').addEventListener('click',()=>window.print());}
// ---------- print field sheet ----------
async function sheetV(k){const p=PK[k];M.innerHTML=`<div class="view stack"><p class="note">Building the field sheet…</p></div>`;
  let secs='';try{const r=await fetch('pages/'+k+'.html');const t=await r.text();const doc=new DOMParser().parseFromString(t,'text/html');
    doc.querySelectorAll('section.card[id]').forEach(s=>{if(s.id==='detail')return;s.querySelectorAll('script,button,.secnav,canvas').forEach(x=>x.remove());s.querySelectorAll('svg').forEach(x=>{if((x.getAttribute('width')||0)>400)x.remove();});secs+=`<section class="card sh">${s.innerHTML}</section>`;});}catch(e){secs='<p class="note">Could not load the page text.</p>';}
  const parts=DATA.parts.filter(x=>x[0]===k);
  const s=SITE[k];
  M.innerHTML=`<div class="view stack sheet"><div class="row noprint" style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn pri" type="button" id="shPr">Print or save as PDF</button><a class="btn" href="${href(k)}">Back to the page</a></div>
   <div><div class="eyebrow">Plant Field Guide · ${GUIDES[p.g].short} ${p.num} · field sheet</div><h1>${esc(p.title)}</h1><p class="lede">${esc(p.desc||'')}</p></div>
   ${s?siteCard(k).replace(/<button[^>]*id="sEdit"[^>]*>.*?<\/button>/,''):''}
   ${parts.length?`<section class="card sh"><h2>Numbered parts</h2><table class="stbl">${parts.map(x=>`<tr><td>${x[1]}</td><td><b>${esc(x[2])}</b>${x[3]?' — '+esc(x[3]):''}</td></tr>`).join('')}</table></section>`:''}
   ${secs}<p class="note">Training reference. Follow site procedures, the manufacturer's data and the applicable codes.</p></div>`;
  $('shPr').addEventListener('click',()=>window.print());}
// ---------- offline packs ----------
async function saveFile(name,blob){let dl=null;try{dl=typeof claude!=='undefined'&&claude.use?await claude.use('downloads'):null;}catch(e){}
  if(dl){try{await dl.save({filename:name,data:blob});toast('Saved');return;}catch(e){if(e&&e.code==='declined')return;}}
  const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);}
async function offlinePack(title,keys,btn){const old=btn&&btn.textContent;try{
  const items=[];for(let i=0;i<keys.length;i++){if(btn)btn.textContent=`Packing ${i+1}/${keys.length}…`;const r=await fetch('pages/'+keys[i]+'.html');items.push([keys[i],await r.text()]);}
  const js=s=>JSON.stringify(s).replace(/<\//g,'<\\/').replace(/<\!--/g,'<\\!--');
  const nav=items.map(([k])=>{const p=PK[k],s=SITE[k];return `<li><button data-k="${k}">${p.g.toUpperCase()}${p.num} ${esc(p.title)}</button>${s?`<details><summary>At ${esc(plantName())}${s.local?': '+esc(s.local):''}</summary>${s.notes?`<p>${esc(s.notes).replace(/\n/g,'<br>')}</p>`:''}${(s.specs||[]).length?`<table>${s.specs.map(r=>`<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join('')}</table>`:''}${(s.steps||[]).length?`<ol>${s.steps.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:''}</details>`:''}</li>`;}).join('');
  const html=`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} · offline</title><style>body{margin:0;font:15px system-ui,sans-serif;color:#1E252C;display:grid;grid-template-columns:300px 1fr;height:100vh}nav{overflow:auto;border-right:1px solid #ccc;padding:12px;background:#F4F5F6}nav h1{font-size:17px}nav ul{list-style:none;padding:0;margin:0;display:grid;gap:6px}nav button{width:100%;text-align:left;font:inherit;padding:8px;border:1px solid #ccc;border-radius:8px;background:#fff;cursor:pointer}nav button.on{border-color:#2A5F8F;background:#E8F0F8}details{font-size:13px;padding:4px 8px}table{border-collapse:collapse}td{border:1px solid #ccc;padding:2px 6px}iframe{width:100%;height:100vh;border:0}@media(max-width:700px){body{grid-template-columns:1fr;grid-template-rows:auto 1fr;height:auto}nav{max-height:40vh}iframe{height:85vh}}</style></head><body><nav><h1>${esc(title)}</h1><p style="font-size:12.5px;color:#555">Offline copy from the Plant Field Guide, ${new Date().toLocaleDateString()}. Works without a connection; progress isn't saved.</p><ul>${nav}</ul></nav><iframe id="f" title="Page"></iframe><scr${''}ipt>const P={${items.map(([k,t])=>JSON.stringify(k)+':'+js(t)).join(',')}};const f=document.getElementById('f');function go(k){f.srcdoc=P[k];document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.k===k));}document.querySelectorAll('nav button').forEach(b=>b.addEventListener('click',()=>go(b.dataset.k)));go(${JSON.stringify(items[0][0])});</scr${''}ipt></body></html>`;
  await saveFile(title.replace(/[^\w\- ]+/g,'').trim().replace(/\s+/g,'-')+'-offline.html',new Blob([html],{type:'text/html'}));}catch(e){toast('Could not build the offline pack');}finally{if(btn)btn.textContent=old;}}
// ---------- role tracks ----------
function roleCard(){const ri=roleIdx(ST.role);if(ri==null)return `<section class="card stack"><h2 style="margin:0">Pick your role</h2><p class="note" style="margin:0">Get a track in three levels, with the pages and practical skills that matter for your job.</p><div class="row" style="display:flex;gap:8px;flex-wrap:wrap">${ROLES.map((r,i)=>`<button class="btn" type="button" data-role="${i}">${esc(r[0])}</button>`).join('')}</div></section>`;
  const R=ROLES[ri],done=new Set(Object.keys(ST.done).filter(k=>ST.done[k]));const li=R[2].findIndex(l=>l[1].some(k=>!done.has(k)));const L=R[2][li<0?R[2].length-1:li];const nx=L[1].find(k=>!done.has(k));
  return `<section class="card stack"><div class="eyebrow">My track</div><h2 style="margin:0">${esc(R[0])}${li<0?' · complete':' · '+L[0]}</h2><div class="bar" style="--c:var(--ok)"><i style="width:${trackPct(ri,done)}%"></i></div><p class="note" style="margin:0">${trackPct(ri,done)}% of track pages done</p><div class="row" style="display:flex;gap:8px;flex-wrap:wrap">${nx?`<a class="btn pri" href="${href(nx)}">Next: ${esc(PK[nx].title)}</a>`:''}<a class="btn" href="#/track">Open my track</a></div></section>`;}
function wireRole(){M.querySelectorAll('[data-role]').forEach(b=>b.addEventListener('click',()=>{ST.role=ROLES[+b.dataset.role][0];save();toast('Track: '+ST.role);if(curKey==='track')trackV();else location.hash='#/track';}));}
function trackV(){const ri=roleIdx(ST.role),done=new Set(Object.keys(ST.done).filter(k=>ST.done[k]));
  let h=`<div class="view stack"><div><div class="eyebrow">Role tracks</div><h1>${ri==null?'Choose your track':esc(ROLES[ri][0])}</h1><p class="lede">${ri==null?'Each track is the guide pages and practical skills for one job, in three levels: Foundation, Core and Advanced.':esc(ROLES[ri][1])}</p></div>
   <div class="row" style="display:flex;gap:8px;flex-wrap:wrap">${ROLES.map((r,i)=>`<button class="btn" type="button" data-role="${i}" aria-pressed="${i===ri}">${esc(r[0])}</button>`).join('')}</div>`;
  if(ri!=null)ROLES[ri][2].forEach((l,li)=>{const t=l[1].filter(k=>done.has(k)).length;
    h+=`<section class="card stack"><div class="row" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><h2 style="margin:0">${li+1}. ${l[0]}</h2><span class="note">${t} of ${l[1].length} pages</span><button class="btn" type="button" data-pack="${li}" style="margin-left:auto">Download offline pack</button></div><div class="bar" style="--c:var(--ok)"><i style="width:${(t/l[1].length*100).toFixed(0)}%"></i></div>
    <div class="list">${l[1].map(k=>pItem(PK[k],ST.done[k]?'✓ done':'')).join('')}</div>
    ${l[2].length?`<h3 style="margin:6px 0 0">Practical skills to get signed off</h3><div class="sks">${l[2].map(x=>tmSkillRow(TM.ok?TM.id:'',SKK[x],false)).join('')}</div>`:''}</section>`;});
  M.innerHTML=h+'</div>';wireRole();
  M.querySelectorAll('[data-pack]').forEach(b=>b.addEventListener('click',()=>{const l=ROLES[ri][2][+b.dataset.pack];offlinePack(ROLES[ri][0]+' '+l[0],l[1],b);}));}
