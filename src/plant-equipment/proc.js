// ---------- procedure engine (shared by the hands-on procedure pages) ----------
const PR={i:0,steps:[],mist:0,done:false,ok:false,rec:[],t0:0,ord:[]};
function procInit(steps){PR.steps=steps;$('pRestart').addEventListener('click',procReset);procReset();}
function procReset(){PR.i=0;PR.mist=0;PR.done=false;PR.rec=[];PR.t0=Date.now();if(typeof onReset==='function')onReset();procShow();}
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const tv=v=>typeof v==='function'?v():v;
function procRec(){$('rec').innerHTML=PR.rec.length?PR.rec.map(r=>`<li>${r}</li>`).join(''):'<li class="note">Nothing recorded yet.</li>';}
function procShow(){const q=$('pq');procRec();
  if(PR.i>=PR.steps.length){if(!PR.done){const B=document.body.dataset;B.pjob=(+(B.pjob||0))+1;B.pclean=(+(B.pclean||0))+(PR.mist===0?1:0);}PR.done=true;const m=Math.round((Date.now()-PR.t0)/60000);
    q.innerHTML=`<div class="pqh"><span class="note">Job complete</span><b>${PR.mist===0?'Clean job: no mistakes':PR.mist+' mistake'+(PR.mist>1?'s':'')+' along the way'}</b></div><p>${tv(PROC_DONE)}</p><p class="note">${m<1?'Under a minute':m+' min'} · ${PR.steps.length} steps. The work record below is what goes on the work order.</p>`;
    if(typeof onStep==='function')onStep();return;}
  const s=PR.steps[PR.i];PR.ok=false;
  let h=`<div class="pqh"><span class="note">Step ${PR.i+1} of ${PR.steps.length}</span><b>${tv(s.t)}</b></div><p>${tv(s.ctx)}</p>`;
  if(s.num)h+=`<div class="pnum"><label for="pIn">${s.num.label}</label><input id="pIn" type="text" inputmode="decimal" style="width:6em"><span class="note">${s.num.unit}</span><button class="btn" type="button" id="pGo">Set</button></div>`;
  else{PR.ord=shuf(tv(s.opts).map((o,k)=>Object.assign({k},o)));h+=`<div class="opts">${PR.ord.map(o=>`<button type="button" class="opt" data-k="${o.k}">${o.t}</button>`).join('')}</div>`;}
  h+=`<div class="fb" id="fb" role="status"></div><button class="btn pri" type="button" id="pNext" hidden>Next step →</button>`;
  q.innerHTML=h;
  const right=why=>{PR.ok=true;$('fb').className='fb good';$('fb').innerHTML='✔ '+why;if(s.go)s.go();if(s.rec)PR.rec.push(tv(s.rec));procRec();$('pNext').hidden=false;procWait();};
  const wrong=why=>{PR.mist++;$('fb').className='fb bad';$('fb').innerHTML='✘ '+why;};
  if(s.num){const go=()=>{const v=parseFloat($('pIn').value);if(isNaN(v))return;const r=s.num.check(v);if(r[0]){$('pIn').disabled=true;$('pGo').disabled=true;right(r[1]);}else wrong(r[1]);};
    $('pGo').addEventListener('click',go);$('pIn').addEventListener('keydown',e=>{if(e.key==='Enter')go();});}
  else q.querySelectorAll('.opt').forEach(b=>b.addEventListener('click',()=>{const o=PR.ord.find(x=>x.k===+b.dataset.k);
    if(o.ok){q.querySelectorAll('.opt').forEach(x=>x.disabled=true);b.classList.add('good');right(o.why);}else{b.classList.add('bad');b.disabled=true;wrong(o.why);}}));
  $('pNext').addEventListener('click',()=>{PR.i++;procShow();$('pq').scrollIntoView({behavior:RM?'auto':'smooth',block:'nearest'});});
  if(typeof onStep==='function')onStep();}
function procWait(){const b=$('pNext');if(!b||b.hidden)return;const s=PR.steps[PR.i];const w=s&&s.wait&&s.wait();b.disabled=!!w;b.textContent=w?tv(s.waitT||'Wait…'):(PR.i===PR.steps.length-1?'Finish the job →':'Next step →');}
// test hook: answer the current step correctly
window.__pj=()=>{const s=PR.steps[PR.i];if(!s)return false;if(s.num){$('pIn').value=s.num.good;$('pGo').click();}else{const o=PR.ord.find(x=>x.ok);document.querySelector(`.opt[data-k="${o.k}"]`).click();}return true;};
