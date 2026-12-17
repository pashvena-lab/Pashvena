/* Expenses (team expenses book at /expenses): admin dashboard of what the team is doing */
const EXP={items:[],log:[],view:"all",who:"",manage:false,loaded:0};
const EXPFS="https://firestore.googleapis.com/v1/projects/pashvena-by-mehvish/databases/(default)/documents/expbook/";
const EXPKEY="%%FIREBASE_API_KEY%%";
async function expHash(pw){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("pashvena-exp:"+pw));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("").slice(0,40);}
const expDec=v=>!v?null:"stringValue" in v?v.stringValue:"doubleValue" in v?v.doubleValue:"integerValue" in v?+v.integerValue:null;
async function expList(col){const k=(PRIV||{}).expBook;let out=[],tok="";do{const r=await fetch(`${EXPFS}${k}/${col}?pageSize=300&key=${EXPKEY}`+(tok?`&pageToken=${tok}`:""));const j=await r.json();if(j.error)throw new Error(j.error.message);(j.documents||[]).forEach(d=>{const o={id:d.name.split("/").pop()};for(const f in d.fields)o[f]=expDec(d.fields[f]);out.push(o)});tok=j.nextPageToken||""}while(tok);return out;}
async function expLoad(){ if(!(PRIV||{}).expBook) return; const [i,l]=await Promise.all([expList("items"),expList("log").catch(()=>[])]); EXP.items=i; EXP.log=l.sort((a,b)=>(b.at||"").localeCompare(a.at||"")); EXP.loaded=Date.now(); expBadge(); }
const expSeen=()=>localStorage.getItem("expSeen")||"";
function expBadge(){ const n=EXP.log.filter(l=>l.at>expSeen()).length, b=document.querySelector('.aside nav button[data-k="expenses"]'); if(!b) return; b.querySelector("i.expn")?.remove(); if(n&&adminTab!=="expenses") b.insertAdjacentHTML("beforeend",`<i class="pulse expn">${n>99?"99+":n}</i>`); }
const eInr=n=>"₹"+Number(n||0).toLocaleString("en-IN",{maximumFractionDigits:0});
const eWhen=t=>{ if(!t) return ""; const d=new Date(t), s=(Date.now()-d)/1000; if(s<60) return "just now"; if(s<3600) return Math.floor(s/60)+" min ago"; if(s<86400&&d.getDate()===new Date().getDate()) return "today "+d.toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"}); return d.toLocaleString("en-IN",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}); };
function adminExpenses(){
  if(!document.getElementById('expcss')){const st=document.createElement('style');st.id='expcss';st.textContent='@media(max-width:900px){.expgrid{grid-template-columns:1fr!important}}.expd,.expd div,.expd td,.expd th{text-align:left}.expd b{font-size:inherit!important;font-family:inherit!important;font-weight:600;display:inline!important;margin:0!important}.expd b.blk{display:block!important}.expd h3{font-size:16px}';document.head.appendChild(st);}
  const t=$("#atab"), k=(PRIV||{}).expBook;
  if(!k){ t.innerHTML=`<div class="kpi" style="max-width:460px"><h3 style="margin-top:0">Connect the expenses book</h3><p class="note">Type the team expenses password once. It's saved privately in admin so you won't be asked again.</p>
      <input id="expPw" type="password" placeholder="Expenses password" style="width:100%;padding:12px;border:1px solid var(--line);border-radius:10px;margin:8px 0">
      <button class="btn btn-dark" onclick="expConnect()">Open expenses</button><p class="note" id="expMsg"></p>
      <p class="note">Team link: <a href="/expenses/" target="_blank" rel="noopener">pashvena.com/expenses</a></p></div>`; return; }
  if(!EXP.loaded){ t.innerHTML=`<p class="note">Loading expenses…</p>`; expLoad().then(()=>adminTab==="expenses"&&adminExpenses()).catch(e=>t.innerHTML=`<p class="note">Couldn't load expenses: ${esc(e.message||e)}</p>`); return; }
  const seenBefore=expSeen(); localStorage.setItem("expSeen",new Date().toISOString()); expBadge();
  const I=EXP.items, L=EXP.log, now=new Date(), mk=now.toISOString().slice(0,7), wk=new Date(Date.now()-7*864e5).toISOString();
  const month=I.filter(x=>(x.date||"").slice(0,7)===mk), mTotal=month.reduce((a,x)=>a+(+x.amount||0),0), all=I.reduce((a,x)=>a+(+x.amount||0),0);
  const active=new Set(L.filter(l=>l.at>=wk).map(l=>l.by)).size, todayN=L.filter(l=>l.action!=="login"&&(l.at||"").slice(0,10)===now.toISOString().slice(0,10)).length;
  // people
  const P={}; const pp=n=>P[n]=P[n]||{n,added:0,amt:0,edits:0,dels:0,logins:0,lastLogin:"",last:""};
  I.forEach(x=>{const p=pp(x.by||"—"); p.added++; p.amt+=(+x.amount||0);});
  L.forEach(l=>{const p=pp(l.by||"—"); if(l.action==="login"){p.logins++; if(l.at>p.lastLogin)p.lastLogin=l.at;} else { if(l.action==="edit")p.edits++; if(l.action==="delete")p.dels++; } if(l.at>p.last)p.last=l.at;});
  const people=Object.values(P).sort((a,b)=>(b.last||"").localeCompare(a.last||""));
  // categories this month
  const cat={}; month.forEach(x=>cat[x.cat||"Other"]=(cat[x.cat||"Other"]||0)+(+x.amount||0)); const cmax=Math.max(1,...Object.values(cat));
  const ic={add:["➕","added","#1f8a4c"],edit:["✏️","edited","#a0702a"],delete:["🗑","deleted","#b3261e"],restore:["↩️","restored","#2a5aa0"],login:["🔑","logged in","#6b5f58"]};
  const F=L.filter(l=>(EXP.view==="all"||(EXP.view==="login"?l.action==="login":EXP.view==="changes"?l.action!=="login":l.action===EXP.view))&&(!EXP.who||l.by===EXP.who)).slice(0,150);
  const row=l=>{const [i,w,c]=ic[l.action]||["•",l.action,"#666"]; let ch=[]; try{ch=JSON.parse(l.changes||"[]")}catch(e){}
    return `<div style="display:flex;gap:10px;padding:10px 0;border-bottom:1px solid var(--line)${l.at>seenBefore&&seenBefore?";background:#fff8ec":""}"><span style="flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:${c}18">${i}</span>
      <div style="flex:1;min-width:0"><div><b>${esc(l.by||"Someone")}</b> <span style="color:${c}">${w}</span> ${l.action==="login"?`<span class="note" style="display:inline">· ${esc(l.label||"")}</span>`:`“${esc(l.label||"")}”`}${l.at>seenBefore&&seenBefore?` <i class="pulse" style="font-style:normal;font-size:10px;padding:1px 6px;border-radius:10px">new</i>`:""}</div>
      ${ch.length?`<div class="note" style="margin-top:2px">${ch.map(c=>`${esc(c[0])}: <s>${esc(c[1])}</s> → <b>${esc(c[2])}</b>`).join(" · ")}</div>`:""}
      <div class="note" style="margin-top:2px">${esc(new Date(l.at).toLocaleString("en-IN",{weekday:"short",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}))} · ${eWhen(l.at)}</div></div></div>`;};
  const kp=(l,v,s)=>`<div class="kpi"><div class="note" style="margin:0">${l}</div><div style="font-size:22px;font-weight:700;margin-top:4px">${v}</div>${s?`<div class="note" style="margin:2px 0 0">${s}</div>`:""}</div>`;
  t.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px">
      <p class="note" style="margin:0">Team link: <a href="/expenses/" target="_blank" rel="noopener">pashvena.com/expenses</a> · updated ${eWhen(EXP.loaded)}</p>
      <div style="display:flex;gap:8px"><button class="btn btn-line" onclick="EXP.loaded=0;adminExpenses()">↻ Refresh</button><button class="btn btn-dark" onclick="EXP.manage=!EXP.manage;adminExpenses()">${EXP.manage?"← Back to dashboard":"✏️ Add / edit expenses"}</button></div></div>
    <div class="expd">${EXP.manage?`<iframe src="/expenses/#k=${k}&n=${encodeURIComponent((Backend.user&&(Backend.user.email||"").split("@")[0])||"Admin")}%20(admin)" title="Expenses" style="width:100%;height:calc(100vh - 190px);min-height:560px;border:1px solid var(--line);border-radius:14px;background:#f7f3ef"></iframe>`:`
    <div class="kpis">${kp("Spent this month",eInr(mTotal),now.toLocaleDateString("en-IN",{month:"long"})+" · "+month.length+" entries")}${kp("Spent in total",eInr(all),I.length+" entries")}${kp("Changes today",todayN,"adds, edits & deletes")}${kp("People active",active,"in the last 7 days")}</div>
    <div style="display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:14px" class="expgrid">
      <div class="kpi"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><h3 style="margin:0">Activity</h3>
        <div style="display:flex;gap:6px;flex-wrap:wrap">${[["all","All"],["changes","Changes"],["add","Added"],["edit","Edited"],["delete","Deleted"],["login","🔑 Logins"]].map(([v,l])=>`<button class="btn ${EXP.view===v?"btn-dark":"btn-line"}" style="padding:6px 10px;font-size:12px" onclick="EXP.view='${v}';adminExpenses()">${l}</button>`).join("")}
        <select onchange="EXP.who=this.value;adminExpenses()" style="padding:6px;border:1px solid var(--line);border-radius:8px"><option value="">Everyone</option>${people.map(p=>`<option ${EXP.who===p.n?"selected":""}>${esc(p.n)}</option>`).join("")}</select></div></div>
        <div style="max-height:620px;overflow:auto;margin-top:6px">${F.length?F.map(row).join(""):`<p class="note">No activity yet.</p>`}</div></div>
      <div>
        <div class="kpi"><h3 style="margin:0 0 8px">People</h3>${people.length?`<table style="width:100%;font-size:13px;border-collapse:collapse"><tr style="text-align:left;color:var(--muted)"><th>Name</th><th>Added</th><th>Edits</th><th>Last login</th></tr>
          ${people.map(p=>`<tr style="border-top:1px solid var(--line)"><td style="padding:7px 4px"><b>${esc(p.n)}</b></td><td>${p.added}<div class="note" style="margin:0">${eInr(p.amt)}</div></td><td>${p.edits}${p.dels?` <span class="note">· ${p.dels} del</span>`:""}</td><td>${p.lastLogin?eWhen(p.lastLogin):"—"}<div class="note" style="margin:0">${p.logins} logins</div></td></tr>`).join("")}</table>`:`<p class="note">Nobody yet.</p>`}</div>
        <div class="kpi" style="margin-top:14px"><h3 style="margin:0 0 8px">This month by category</h3>${Object.entries(cat).sort((a,b)=>b[1]-a[1]).map(([c,v])=>`<div style="display:grid;grid-template-columns:110px 1fr 80px;gap:8px;align-items:center;font-size:13px;margin:6px 0"><span>${esc(c)}</span><i style="display:block;height:9px;border-radius:5px;background:#7a2c36;width:${v/cmax*100}%"></i><b style="text-align:right">${eInr(v)}</b></div>`).join("")||`<p class="note">Nothing this month.</p>`}</div>
        <div class="kpi" style="margin-top:14px"><h3 style="margin:0 0 8px">Latest expenses</h3>${I.slice().sort((a,b)=>(b.at||"").localeCompare(a.at||"")).slice(0,8).map(x=>`<div style="display:flex;gap:10px;align-items:center;padding:6px 0;border-top:1px solid var(--line);cursor:${x.receipt?"zoom-in":"default"}" ${x.receipt?`onclick="expPhoto('${x.id}')"`:""}><span style="width:40px;height:40px;border-radius:8px;flex:none;background:#f1ebe5 ${x.receipt?`url('${x.receipt}') center/cover`:""};display:grid;place-items:center">${x.receipt?"":"🧾"}</span><div style="flex:1;min-width:0;font-size:13px"><b class="blk" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(x.item||x.cat)}</b><span class="note" style="margin:0">${esc(x.cat)} · ${esc(x.by||"")} · ${eWhen(x.at)}</span></div><b>${eInr(x.amount)}</b></div>`).join("")||`<p class="note">No expenses yet.</p>`}</div>
      </div></div>`}</div>`;
}
function expPhoto(id){ const x=EXP.items.find(i=>i.id===id); if(x&&x.receipt) showModal(`<h3 style="margin-top:0">${esc(x.item||x.cat)} · ${eInr(x.amount)}</h3><img src="${x.receipt}" alt="Receipt" style="width:100%;border-radius:10px">`); }
async function expConnect(){
  const pw=$("#expPw").value; if(!pw) return; const k=await expHash(pw), m=$("#expMsg"); m.textContent="Checking…";
  try{ const r=await fetch(`${EXPFS}${k}/items?pageSize=1&key=${EXPKEY}`);
    if(!r.ok){ m.textContent="Wrong password."; return; }
    await Backend.put("private","config",{...(PRIV||{}),expBook:k,updated:Date.now()}); PRIV={...(PRIV||{}),expBook:k}; EXP.loaded=0; adminExpenses(); }
  catch(e){ m.textContent="Couldn't save: "+(e.message||e); }
}
// keep the menu badge fresh: new expense activity since you last looked
(function(){ const ra=renderAdmin; renderAdmin=function(){ const r=ra.apply(this,arguments); setTimeout(expBadge,50); return r; };
  let started=false; setInterval(()=>{ if(!started&&(PRIV||{}).expBook){ started=true; expLoad().catch(()=>{}); } },3000);
  setInterval(()=>{ if((PRIV||{}).expBook&&!document.hidden) expLoad().then(()=>{ if(adminTab==="expenses"&&!EXP.manage) {} }).catch(()=>{}); },120000); })();
