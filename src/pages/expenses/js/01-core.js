const PROJECT="pashvena-by-mehvish", KEY="%%FIREBASE_API_KEY%%";
const CATS=["🧵 Fabric","🎀 Laces","🪡 Patches","🧶 Threads","✨ Zari / tilla thread","🔘 Buttons","🎐 Tassels & latkans","💎 Beads & stones","🎨 Dyeing","✂️ Stitching","🌸 Embroidery work","🧼 Washing & ironing","📦 Packaging","🏷️ Labels & tags","🚚 Courier","🛺 Transport","📸 Photoshoot","📣 Ads & marketing","👩‍🔧 Wages","🏠 Rent & bills","🧾 Other"];
const catName=c=>c.replace(/^\S+\s/,"");
let BOOK=null, ME="", ITEMS=[], PHOTO="", CAT="", EDIT=null, KEEP=false;
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const inr=n=>"₹"+Number(n||0).toLocaleString("en-IN",{maximumFractionDigits:2});
const base=()=>`https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/expbook/${BOOK}/items`;
function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove("on"),2400);}
async function sha(s){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("").slice(0,40);}

/* ---- Firestore (REST) ---- */
const enc=v=>v===null||v===undefined||v===""?{nullValue:null}:typeof v==="number"?{doubleValue:v}:{stringValue:String(v)};
const dec=v=>!v?null:"stringValue" in v?v.stringValue:"doubleValue" in v?v.doubleValue:"integerValue" in v?+v.integerValue:"timestampValue" in v?v.timestampValue:null;
async function listAll(){
  let out=[], tok="";
  do{ const r=await fetch(base()+`?pageSize=300&key=${KEY}`+(tok?`&pageToken=${tok}`:""));
      if(r.status===403||r.status===401) throw new Error("locked");
      const j=await r.json(); if(j.error) throw new Error(j.error.message);
      (j.documents||[]).forEach(d=>{const o={id:d.name.split("/").pop()}; for(const k in d.fields) o[k]=dec(d.fields[k]); out.push(o);});
      tok=j.nextPageToken||""; }while(tok);
  return out;
}
const logBase=()=>base().replace(/\/items$/,"/log");
async function writeLog(o){ try{ const fields={}; for(const k in o) fields[k]=enc(o[k]); await fetch(logBase()+`?key=${KEY}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({fields})}); }catch(e){} }
async function listLog(){ let out=[],tok=""; do{ const r=await fetch(logBase()+`?pageSize=300&key=${KEY}`+(tok?`&pageToken=${tok}`:"")); const j=await r.json(); if(j.error) throw new Error(j.error.message);
  (j.documents||[]).forEach(d=>{const o={id:d.name.split("/").pop()}; for(const k in d.fields) o[k]=dec(d.fields[k]); out.push(o);}); tok=j.nextPageToken||""; }while(tok); return out; }
async function saveDoc(id,o){ const fields={}; for(const k in o) fields[k]=enc(o[k]);
  const r=await fetch(base()+"/"+id+`?key=${KEY}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({fields})}); const j=await r.json(); if(!r.ok) throw new Error((j.error&&j.error.message)||"Could not save"); return j; }
async function delDoc(id){ const r=await fetch(base()+"/"+id+`?key=${KEY}`,{method:"DELETE"}); if(!r.ok){ const j=await r.json().catch(()=>({})); throw new Error((j.error&&j.error.message)||"Could not delete"); } }
async function addDoc(o){
  const fields={}; for(const k in o) fields[k]=enc(o[k]);
  const r=await fetch(base()+`?key=${KEY}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({fields})});
  const j=await r.json(); if(!r.ok) throw new Error((j.error&&j.error.message)||"Could not save"); return j;
}
const FIELDS=[["date","Date"],["cat","Category"],["item","Item"],["shop","Shop"],["amount","Amount"],["meters","Meters"],["qty","For how many"],["forWhat","For"],["paidBy","Paid by"],["pay","Payment"],["note","Notes"]];
const fmtV=(k,v)=>v===null||v===undefined||v===""?"—":k==="amount"?inr(v):String(v);

/* ---- lock ---- */
$("#me").value=localStorage.getItem("expMe")||"";
$("#lockForm").onsubmit=async e=>{
  e.preventDefault(); const err=$("#lockErr"); err.textContent="";
  const pw=$("#pw").value, me=$("#me").value.trim(); if(!me){err.textContent="Please type your name.";return;}
  const b=e.target.querySelector("button"); b.disabled=true; b.textContent="Checking…";
  BOOK=await sha("pashvena-exp:"+pw);
  try{ ITEMS=await listAll(); }catch(x){ BOOK=null; b.disabled=false; b.textContent="Open"; err.textContent=x.message==="locked"?"Wrong password. Please try again.":"Couldn't connect. Check your internet and try again."; return; }
  ME=me; localStorage.setItem("expMe",me); sessionStorage.setItem("expBook",BOOK); open_();
};
const device=()=>{const u=navigator.userAgent;const os=/iPhone/.test(u)?"iPhone":/iPad/.test(u)?"iPad":/Android/.test(u)?"Android phone":/Windows/.test(u)?"Windows computer":/Mac/.test(u)?"Mac":"Computer";const br=/Edg\//.test(u)?"Edge":/CriOS|Chrome\//.test(u)?"Chrome":/FxiOS|Firefox/.test(u)?"Firefox":/Safari/.test(u)?"Safari":"browser";return os+" · "+br;};
function logLogin(){ if(document.documentElement.classList.contains("embed")||sessionStorage.getItem("expLogged")) return; sessionStorage.setItem("expLogged","1"); writeLog({at:new Date().toISOString(),by:ME,action:"login",item:"",label:device(),changes:"",before:""}); }
function open_(){ logLogin(); if(document.documentElement.classList.contains("embed")) $("#outBtn").classList.add("hide"); $("#lock").classList.add("hide"); $("#app").classList.remove("hide"); $("#whoName").textContent="Hi, "+ME; initForm(); draw(); }
function logout(){ sessionStorage.removeItem("expBook"); sessionStorage.removeItem("expLogged"); location.reload(); }
const HP=new URLSearchParams(location.hash.slice(1)); if(HP.get("k")){ sessionStorage.setItem("expBook",HP.get("k")); localStorage.setItem("expMe",HP.get("n")||"Admin"); history.replaceState(null,"",location.pathname); document.documentElement.classList.add("embed"); }
(async()=>{ const b=sessionStorage.getItem("expBook"); ME=localStorage.getItem("expMe")||""; if(b&&ME){ BOOK=b; try{ ITEMS=await listAll(); open_(); }catch(e){ sessionStorage.removeItem("expBook"); BOOK=null; } } })();

function tab(t){ document.querySelectorAll(".tabs button").forEach(b=>b.classList.toggle("on",b.dataset.t===t)); $("#t-add").classList.toggle("hide",t!=="add"); $("#t-list").classList.toggle("hide",t!=="list"); if(t==="list") refresh(); }
async function refresh(){ try{ ITEMS=await listAll(); draw(); }catch(e){} }

/* ---- form ---- */
function initForm(){
  const f=$("#f"); f.date.value=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
  f.paidBy.value=f.paidBy.value||ME;
  const known=new Set(CATS.map(catName)), extra=[...new Set([...ITEMS.map(x=>x.cat),...JSON.parse(localStorage.getItem("expCats")||"[]")])].filter(c=>c&&!known.has(c)).sort();
  $("#cats").innerHTML=CATS.filter(c=>!/Other$/.test(c)).concat(extra.map(c=>"🏷 "+c)).concat(["🧾 Other"]).map(c=>`<button type="button" data-c="${esc(c)}">${esc(c)}</button>`).join("")+`<button type="button" data-c="__new" style="border-style:dashed;color:var(--wine)">➕ New category</button>`;
  $("#catOther").placeholder="Type the new category, e.g. Velvet, Sequins";
  $("#cats").onclick=e=>{const b=e.target.closest("button"); if(!b) return; CAT=b.dataset.c; document.querySelectorAll("#cats button").forEach(x=>x.classList.toggle("on",x===b)); $("#catOther").classList.toggle("hide",CAT!=="__new"); if(CAT==="__new"){ $("#catOther").value=""; $("#catOther").focus(); }};
}
$("#file").onchange=async e=>{
  const file=e.target.files[0]; if(!file) return; $("#ph").innerHTML="<b>⏳</b>Preparing photo…";
  try{ PHOTO=await shrink(file); $("#ph").innerHTML=`<img src="${PHOTO}" alt="Receipt"><button type="button" class="x" onclick="event.stopPropagation();PHOTO='';this.parentNode.innerHTML='<b>📷</b>Tap to take or choose a photo'">✕</button>`; }
  catch(x){ PHOTO=""; $("#ph").innerHTML="<b>📷</b>Couldn't read that photo. Try again."; }
  e.target.value="";
};
function shrink(file){ return new Promise((ok,no)=>{ const img=new Image(), u=URL.createObjectURL(file);
  img.onload=()=>{ let w=img.naturalWidth,h=img.naturalHeight; const m=1400; if(Math.max(w,h)>m){const s=m/Math.max(w,h); w=Math.round(w*s); h=Math.round(h*s);}
    const c=document.createElement("canvas"); c.width=w; c.height=h; const x=c.getContext("2d"); x.fillStyle="#fff"; x.fillRect(0,0,w,h); x.drawImage(img,0,0,w,h);
    let q=.8, d=c.toDataURL("image/jpeg",q); while(d.length>700000&&q>.35){ q-=.1; d=c.toDataURL("image/jpeg",q); }
    URL.revokeObjectURL(u); d.length>900000?no():ok(d); };
  img.onerror=()=>no(); img.src=u; }); }
$("#f").onsubmit=async e=>{
  e.preventDefault(); const f=e.target, err=$("#fErr"); err.textContent="";
  if(!CAT){ err.textContent="Please choose a category."; return; }
  const cat=CAT==="__new"?$("#catOther").value.trim().replace(/\s+/g," ").slice(0,40):catName(CAT);
  if(!cat){ err.textContent="Please type the new category name."; return; }
  if(CAT==="__new"){ const L=JSON.parse(localStorage.getItem("expCats")||"[]"); if(!L.includes(cat)) localStorage.setItem("expCats",JSON.stringify([...L,cat])); }
  const amount=parseFloat(f.amount.value); if(!(amount>0)){ err.textContent="Please enter the amount."; return; }
  const o={date:f.date.value,cat,item:f.item.value.trim(),shop:f.shop.value.trim(),amount,
    meters:f.meters.value?parseFloat(f.meters.value):null, qty:f.qty.value?parseFloat(f.qty.value):null, forWhat:f.qty.value?f.forWhat.value:"",
    paidBy:f.paidBy.value.trim(), pay:f.pay.value, note:f.note.value.trim(), by:ME, at:new Date().toISOString(), receipt:PHOTO||""};
  const b=$("#saveBtn"); b.disabled=true; b.textContent="Saving…";
  if(EDIT){ const old=ITEMS.find(x=>x.id===EDIT)||{}; o.by=old.by||ME; o.at=old.at||o.at; o.edited=new Date().toISOString(); o.editedBy=ME; if(!PHOTO&&KEEP) o.receipt=old.receipt||"";
    const ch=FIELDS.filter(([k])=>String(old[k]??"")!==String(o[k]??"")).map(([k,l])=>[l,fmtV(k,old[k]),fmtV(k,o[k])]); if((old.receipt||"")!==(o.receipt||"")) ch.push(["Receipt photo",old.receipt?"old photo":"none",o.receipt?"new photo":"removed"]);
    try{ await saveDoc(EDIT,o); if(ch.length) await writeLog({at:o.edited,by:ME,action:"edit",item:EDIT,label:(o.item||o.cat)+" · "+inr(o.amount),changes:JSON.stringify(ch),before:""}); toast(ch.length?"✓ Changes saved":"No changes"); cancelEdit(); refresh(); tab("list"); }
    catch(x){ err.textContent="Couldn't save: "+x.message; } finally{ b.disabled=false; b.textContent=EDIT?"Save changes":"Save expense"; } return; }
  try{ const res=await addDoc(o); writeLog({at:o.at,by:ME,action:"add",item:res.name.split("/").pop(),label:(o.item||o.cat)+" · "+inr(o.amount),changes:"",before:""}); toast("✓ Expense saved"); f.reset(); PHOTO=""; CAT=""; $("#ph").innerHTML="<b>📷</b>Tap to take or choose a photo"; initForm(); scrollTo({top:0,behavior:"smooth"}); refresh(); }
  catch(x){ err.textContent="Couldn't save: "+x.message; }
  finally{ b.disabled=false; b.textContent="Save expense"; }
};

/* ---- list ---- */
const monthKey=d=>(d||"").slice(0,7), monthName=k=>{ if(!k) return ""; const [y,m]=k.split("-"); return new Date(+y,+m-1,1).toLocaleDateString("en-IN",{month:"long",year:"numeric"}); };
function draw(){
  ITEMS.sort((a,b)=>(b.date||"").localeCompare(a.date||"")||(b.at||"").localeCompare(a.at||""));
  const ms=[...new Set(ITEMS.map(x=>monthKey(x.date)).filter(Boolean))], selM=$("#fMonth").value, selC=$("#fCat").value;
  $("#fMonth").innerHTML=`<option value="">All months</option>`+ms.map(m=>`<option value="${m}">${monthName(m)}</option>`).join(""); $("#fMonth").value=ms.includes(selM)?selM:"";
  const cs=[...new Set(ITEMS.map(x=>x.cat).filter(Boolean))].sort();
  $("#fCat").innerHTML=`<option value="">All categories</option>`+cs.map(c=>`<option>${esc(c)}</option>`).join(""); $("#fCat").value=cs.includes(selC)?selC:"";
  const L=ITEMS.filter(x=>(!$("#fMonth").value||monthKey(x.date)===$("#fMonth").value)&&(!$("#fCat").value||x.cat===$("#fCat").value));
  const total=L.reduce((s,x)=>s+(+x.amount||0),0), meters=L.reduce((s,x)=>s+(+x.meters||0),0);
  $("#stats").innerHTML=`<div><small>Total spent</small><b>${inr(total)}</b></div><div><small>Entries</small><b>${L.length}</b></div><div><small>Meters bought</small><b>${meters?meters.toLocaleString("en-IN")+" m":"—"}</b></div>`;
  const by={}; L.forEach(x=>by[x.cat||"Other"]=(by[x.cat||"Other"]||0)+(+x.amount||0)); const mx=Math.max(1,...Object.values(by));
  $("#bars").innerHTML=Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([c,v])=>`<div class="bar"><span>${esc(c)}</span><i style="width:${v/mx*100}%"></i><span>${inr(v)}</span></div>`).join("")||`<p class="sub">Nothing yet.</p>`;
  $("#list").innerHTML=L.length?L.map(x=>`<div class="item" onclick="show('${x.id}')"><div class="th" style="${x.receipt?`background-image:url('${x.receipt}')`:""}">${x.receipt?"":"🧾"}</div>
    <div class="mid"><b>${esc(x.item||x.cat)}</b><small><span class="tag">${esc(x.cat)}</span> ${esc(new Date(x.date).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}))}${x.meters?" · "+x.meters+" m":""}${x.qty?" · for "+x.qty+" "+esc(x.forWhat):""}</small><small>Added by ${esc(x.by||"—")}${x.edited?`<span class="ed">✎ edited</span>`:""}</small></div>
    <div class="amt">${inr(x.amount)}</div></div>`).join(""):`<div class="empty">No expenses here yet.<br>Tap "Add expense" to add the first one.</div>`;
}
function show(id){
  const x=ITEMS.find(i=>i.id===id); if(!x) return;
  const per=x.qty>0?inr(x.amount/x.qty)+" per "+String(x.forWhat||"piece").replace(/s$/,"").toLowerCase():"";
  $("#sheet").innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center"><h2>${esc(x.item||x.cat)}</h2><button class="btn line" style="width:auto;height:36px;margin:0;padding:0 14px" onclick="document.getElementById('modal').classList.remove('on')">Close</button></div>
    <div style="font-size:26px;font-weight:700;margin-top:6px">${inr(x.amount)}</div>
    <div class="kv"><span>Date</span><span>${esc(new Date(x.date).toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"long",year:"numeric"}))}</span>
    <span>Category</span><span>${esc(x.cat)}</span>${x.shop?`<span>Shop</span><span>${esc(x.shop)}</span>`:""}
    ${x.meters?`<span>Meters</span><span>${x.meters} m${x.meters?` (${inr(x.amount/x.meters)} per m)`:""}</span>`:""}
    ${x.qty?`<span>For</span><span>${x.qty} ${esc(x.forWhat)}${per?` · ${per}`:""}</span>`:""}
    ${x.paidBy?`<span>Paid by</span><span>${esc(x.paidBy)}${x.pay?" · "+esc(x.pay):""}</span>`:""}
    ${x.note?`<span>Notes</span><span>${esc(x.note)}</span>`:""}
    <span>Added by</span><span>${esc(x.by||"—")}${x.at?" · "+esc(new Date(x.at).toLocaleString("en-IN",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})):""}</span>
    ${x.edited?`<span>Last edited</span><span>${esc(x.editedBy||"—")} · ${esc(new Date(x.edited).toLocaleString("en-IN",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}))}</span>`:""}</div>
    <div class="acts"><button class="btn" onclick="startEdit('${x.id}')">✏️ Edit</button><button class="btn red" onclick="removeIt('${x.id}')">🗑 Delete</button></div>
    ${x.receipt?`<img src="${x.receipt}" alt="Receipt"><a class="btn line" href="${x.receipt}" download="receipt-${esc(x.date)}.jpg">Save receipt photo</a>`:`<p class="sub" style="margin-top:14px">No receipt photo.</p>`}`;
  $("#modal").classList.add("on");
}
function startEdit(id){
  const x=ITEMS.find(i=>i.id===id); if(!x) return; $("#modal").classList.remove("on"); tab("add"); EDIT=id; KEEP=!!x.receipt; PHOTO="";
  const f=$("#f"); initForm(); f.date.value=x.date||""; f.item.value=x.item||""; f.shop.value=x.shop||""; f.amount.value=x.amount??""; f.meters.value=x.meters??""; f.qty.value=x.qty??""; f.forWhat.value=x.forWhat||"Suits"; f.paidBy.value=x.paidBy||""; f.pay.value=x.pay||""; f.note.value=x.note||"";
  const btn=[...document.querySelectorAll("#cats button")].find(b=>b.dataset.c!=="__new"&&catName(b.dataset.c)===x.cat);
  if(btn) btn.click(); else { const n=document.querySelector('#cats button[data-c="__new"]'); n.click(); $("#catOther").value=x.cat||""; }
  $("#ph").innerHTML=x.receipt?`<img src="${x.receipt}" alt="Receipt"><button type="button" class="x" onclick="event.stopPropagation();KEEP=false;PHOTO='';this.parentNode.innerHTML='<b>📷</b>Tap to take or choose a photo'">✕</button>`:"<b>📷</b>Tap to take or choose a photo";
  f.querySelector("h2").textContent="Edit expense"; $("#saveBtn").textContent="Save changes";
  let bar=$("#editbar"); if(!bar){ bar=document.createElement("div"); bar.id="editbar"; bar.className="editbar"; f.prepend(bar); } bar.innerHTML=`<span>✏️ Editing an expense</span><button type="button" onclick="cancelEdit()">Cancel</button>`;
  scrollTo({top:0,behavior:"smooth"});
}
function cancelEdit(){ EDIT=null; KEEP=false; PHOTO=""; const f=$("#f"); f.reset(); $("#editbar")?.remove(); f.querySelector("h2").textContent="New expense"; $("#saveBtn").textContent="Save expense"; $("#ph").innerHTML="<b>📷</b>Tap to take or choose a photo"; CAT=""; initForm(); }
async function removeIt(id){
  const x=ITEMS.find(i=>i.id===id); if(!x) return;
  if(!confirm(`Delete "${x.item||x.cat}" (${inr(x.amount)})?\n\nIt will be kept in Changes, so it can be brought back.`)) return;
  try{ const {id:_,...rest}=x; await writeLog({at:new Date().toISOString(),by:ME,action:"delete",item:id,label:(x.item||x.cat)+" · "+inr(x.amount),changes:"",before:JSON.stringify(rest)}); await delDoc(id); $("#modal").classList.remove("on"); toast("Deleted — you can restore it from Changes"); refresh(); }
  catch(e){ toast("Couldn't delete: "+e.message); }
}
let LOGS=[];
async function showLog(){
  $("#sheet").innerHTML=`<h2>🕘 Changes</h2><p class="sub">Loading…</p>`; $("#modal").classList.add("on");
  try{ LOGS=(await listLog()).sort((a,b)=>(b.at||"").localeCompare(a.at||"")); }catch(e){ $("#sheet").innerHTML=`<h2>🕘 Changes</h2><p class="sub">Couldn't load changes.</p>`; return; }
  drawLog("all");
}
function drawLog(view){
  const ic={add:["➕","added"],edit:["✏️","edited"],delete:["🗑","deleted"],restore:["↩️","restored"],login:["🔑","logged in"]};
  const L=LOGS.filter(l=>view==="all"||(view==="login"?l.action==="login":l.action!=="login"));
  $("#sheet").innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center"><h2>🕘 Changes</h2><button class="btn line" style="width:auto;height:36px;margin:0;padding:0 14px" onclick="document.getElementById('modal').classList.remove('on')">Close</button></div>
    <p class="sub">Who logged in, and every expense added, edited or deleted — with the time.</p>
    <div class="tabs" style="margin:0 0 6px">${[["all","All"],["changes","Changes"],["login","🔑 Logins"]].map(([k,t])=>`<button class="${view===k?"on":""}" onclick="drawLog('${k}')">${t}</button>`).join("")}</div>
    ${L.length?L.map(l=>{ if(l.action==="login") return `<div class="log"><b><span class="ic">🔑</span>${esc(l.by||"Someone")} logged in</b><small>${esc(new Date(l.at).toLocaleString("en-IN",{weekday:"short",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}))} · ${esc(l.label||"")}</small></div>`;const [i,w]=ic[l.action]||["•",l.action]; let ch=[]; try{ch=JSON.parse(l.changes||"[]")}catch(e){}
      const gone=l.action==="delete"&&l.before&&!ITEMS.some(x=>x.id===l.item);
      return `<div class="log"><b><span class="ic">${i}</span>${esc(l.by||"Someone")} ${w} “${esc(l.label||"")}”</b><small>${esc(new Date(l.at).toLocaleString("en-IN",{weekday:"short",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}))}</small>
        ${ch.length?`<ul>${ch.map(c=>`<li>${esc(c[0])}: <s style="color:#a99">${esc(c[1])}</s> → <b>${esc(c[2])}</b></li>`).join("")}</ul>`:""}
        ${gone?`<button class="btn line" style="height:38px;margin-top:8px" onclick="restoreIt('${l.id}')">↩️ Restore this expense</button>`:""}</div>`}).join(""):`<div class="empty">No changes yet.</div>`}`;
}
async function restoreIt(logId){
  const l=LOGS.find(x=>x.id===logId); if(!l) return; let o; try{o=JSON.parse(l.before)}catch(e){return}
  const keep=["date","cat","item","shop","amount","meters","qty","forWhat","paidBy","pay","note","by","at","receipt","edited","editedBy"]; const d={}; keep.forEach(k=>{ if(k in o) d[k]=o[k]; });
  try{ await saveDoc(l.item,d); await writeLog({at:new Date().toISOString(),by:ME,action:"restore",item:l.item,label:l.label,changes:"",before:""}); toast("↩️ Restored"); await refresh(); showLog(); }
  catch(e){ toast("Couldn't restore: "+e.message); }
}
function csv(){
  const L=ITEMS.filter(x=>(!$("#fMonth").value||monthKey(x.date)===$("#fMonth").value)&&(!$("#fCat").value||x.cat===$("#fCat").value));
  const H=["Date","Category","Item","Shop","Amount (₹)","Meters","For how many","For","Paid by","Payment","Notes","Added by","Has receipt"];
  const q=v=>`"${String(v??"").replace(/"/g,'""')}"`;
  const rows=[H.map(q).join(",")].concat(L.map(x=>[x.date,x.cat,x.item,x.shop,x.amount,x.meters??"",x.qty??"",x.forWhat,x.paidBy,x.pay,x.note,x.by,x.receipt?"Yes":"No"].map(q).join(",")));
  const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob(["﻿"+rows.join("\n")],{type:"text/csv"})); a.download="pashvena-expenses"+($("#fMonth").value?"-"+$("#fMonth").value:"")+".csv"; a.click();
}
