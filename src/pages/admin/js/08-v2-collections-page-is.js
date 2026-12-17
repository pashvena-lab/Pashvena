/* v2: Collections page is a simple list with Edit; designers and collectors kept apart */
var COLL_OPEN="";
function slugK(e){return String(e||"").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}
function ownerKeys(c){return(c.owners||[]).map(e=>(TEAM&&TEAM.keys&&TEAM.keys[e])||slugK(e))}
collSave=async function(){if(JSON.stringify(COLLS).length>9e5)throw new Error("Too much data: use smaller cover photos.");await Backend.put("settings","collections",{list:COLLS.map(c=>({id:c.id,name:c.name||"",by:c.by||"",desc:c.desc||"",cover:c.cover||"",owners:c.owners||[],keys:ownerKeys(c),active:c.active!==false,created:c.created||Date.now()})),updated:Date.now()})};
function isCollProd(p){if(!p)return!1;if(p.coll)return!0;const em=emOf(p);return!!em&&isCollector(em)}
/* approving a collector's product puts it in their collection */
approveDesign=function(id){const p=byId(id),em=p&&emOf(p),c=p&&!p.coll&&em&&COLLS.find(x=>(x.owners||[]).includes(em));return setApproval(id,{approval:"approved",approvalNote:"",approved:Date.now(),hidden:!1,...(c?{coll:c.id}:{})},"✓ Approved. It's now on the website")};
/* Designers page: only designers, their requests and their products */
collCardOnDesigners=async function(){};
accCardOnDesigners=function(){const t=$("#atab");if(!t||adminTab!=="designers")return;let c=document.getElementById("acccard");if(c)c.remove();
  const L=(ACCREQS||[]).filter(r=>r.status==="New"&&r.role!=="collector"&&!(TEAM.emails||[]).includes(r.email));if(!L.length)return;
  c=document.createElement("div");c.className="acard";c.id="acccard";c.style.borderLeft="4px solid var(--gold)";
  c.innerHTML=`<h3>🔔 Designers waiting for access <i class="status">${L.length}</i></h3>${L.map(r=>accRow(r,"designer")).join("")}`;t.insertBefore(c,t.firstChild)};
function accRow(r,role){const other=role==="collector"?"designer":"collector";return `<div class="crow"><div class="ci">${role==="collector"?"📚":"🎨"}</div><div class="cm"><b>${esc(r.name||"(no name)")}</b><br><small>Login: ${esc(accLogin(r.email))}${r.phone?" · "+esc(r.phone):""} · ${fmtDate(r.created)}</small></div>
  <div class="ca"><button class="sbtn" style="background:var(--maroon);color:#fff;border-color:var(--maroon)" onclick="accApprove('${esc(r.id)}','${role}')">✓ Approve</button><button class="sbtn" onclick="accDecline('${esc(r.id)}')">✗ Decline</button><button class="linkbtn" style="font-size:12px" onclick="accApprove('${esc(r.id)}','${other}')">approve as ${other} instead</button></div></div>`}
(function(){const ad0=adminDesigners;adminDesigners=function(){const T=TEAM,P=PRODUCTS;try{TEAM={...T,emails:(T.emails||[]).filter(e=>!isCollector(e))};PRODUCTS=P.filter(p=>!isCollProd(p));return ad0.apply(this,arguments)}finally{TEAM=T;PRODUCTS=P}}})();
/* Collections page */
adminCollections=async function(){
  $("#atopx").innerHTML='<button class="btn btn-dark" onclick="collNew()">+ New collection</button>';
  if(!COLL_LOADED){$("#atab").innerHTML='<p class="note">Loading…</p>';await loadColls();COLL_LOADED=!0;
    if(COLLS.some(c=>JSON.stringify(c.keys||[])!==JSON.stringify(ownerKeys(c))))collSave().catch(()=>{})}
  const nm=e=>(TEAM.names||{})[e]||accLogin(e),team=TEAM.emails||[];
  const live=c=>PRODUCTS.filter(p=>p.coll===c.id&&isLive(p)).length;
  const reqs=(ACCREQS||[]).filter(r=>r.status==="New"&&r.role==="collector"&&!team.includes(r.email));
  const pend=PRODUCTS.filter(p=>isPending(p)&&isCollProd(p));
  const cov=c=>{const p=PRODUCTS.find(p=>p.coll===c.id);return c.cover||(p&&collImg(p))||""};
  const row=(c,i)=>{const open=COLL_OPEN===c.id,img=cov(c),ow=c.owners||[];return `<div class="crow ${c.active===false?"off":""}"><div class="ci">${img?`<img src="${esc(img)}" alt="">`:"📚"}</div>
    <div class="cm"><b>${esc(c.name||"Untitled")}</b>${c.by?` <i>by ${esc(c.by)}</i>`:""}<br><small>${ow.length?"👤 "+ow.map(e=>esc(nm(e))).join(", "):"No collector"} · ${live(c)} live${c.active===false?" · <b>Hidden</b>":""}</small></div>
    <div class="ca"><button class="sbtn" onclick="COLL_OPEN=COLL_OPEN==='${c.id}'?'':'${c.id}';adminCollections()">${open?"Close":"✏️ Edit"}</button></div></div>
    ${open?`<div class="cedit">
      <label>Collection name<input value="${esc(c.name||"")}" onchange="collSet(${i},'name',this.value.trim())"></label>
      <label>Shown on website as "Collection by …"<input value="${esc(c.by||"")}" onchange="collSet(${i},'by',this.value.trim())" placeholder="e.g. Crewel by Hanan"></label>
      <label>Short description<textarea rows="2" onchange="collSet(${i},'desc',this.value.trim())" placeholder="What makes this collection special">${esc(c.desc||"")}</textarea></label>
      <div class="lbl">Who uploads to it</div>
      <div class="olist">${team.filter(e=>ow.includes(e)||isCollector(e)).map(e=>`<label><input type="checkbox" ${ow.includes(e)?"checked":""} onchange="collOwner(${i},'${esc(e)}',this.checked)"> ${esc(nm(e))} <small>(${esc(accLogin(e))})</small></label>`).join("")||"<small>Nobody yet</small>"}</div>
      ${ow.map(e=>`<div class="pp"><span>👤 <b>${esc(nm(e))}</b> <small>login: ${esc(accLogin(e))}</small></span><span><button class="sbtn" onclick="pplRename('${esc(e)}')">Rename</button><button class="sbtn" onclick="pplRole('${esc(e)}','designer')">Move to Designers</button><button class="sbtn red" onclick="pplRemove('${esc(e)}')">Remove access</button></span></div>`).join("")}
      <div class="acts"><button class="sbtn" onclick="collSet(${i},'active',${c.active===false})">${c.active===false?"👁 Show on website":"🙈 Hide from website"}</button>
        <label class="sbtn" style="cursor:pointer">🖼 Cover photo<input type="file" accept="image/*" hidden onchange="collCoverUp(${i},this)"></label>
        ${c.cover?`<button class="sbtn" onclick="collSet(${i},'cover','')">Remove cover</button>`:""}
        <button class="sbtn" onclick="window.open('/collections','_blank')">↗ View</button>
        <button class="sbtn red" onclick="collDel(${i})">Delete collection</button></div></div>`:""}`};
  $("#atab").innerHTML=`<div class="collv2">
  ${reqs.length?`<div class="acard" style="border-left:4px solid var(--gold)"><h3>🔔 Collectors waiting for access <i class="status">${reqs.length}</i></h3>${reqs.map(r=>accRow(r,"collector")).join("")}</div>`:""}
  ${pend.length?`<div class="acard" style="border-left:4px solid var(--gold)"><h3>⏳ Products waiting for approval <i class="status">${pend.length}</i></h3>${pend.map(p=>`<div class="crow"><div class="ci">${coverHTML(p,0)}</div><div class="cm"><b>${esc(p.name)}</b><br><small>${esc(nm(emOf(p)))} · ${esc(p.cat)} · website ${inr(p.price)}</small></div><div class="ca"><button class="sbtn" style="background:var(--maroon);color:#fff;border-color:var(--maroon)" onclick="approveDesign('${p.id}')">✓ Approve</button><button class="sbtn" onclick="startWizard('${p.id}')">View / edit</button><button class="sbtn" onclick="rejectDesign('${p.id}')">✗ Reject</button></div></div>`).join("")}</div>`:""}
  <div class="acard"><h3>📚 Collections (${COLLS.length})</h3><p class="hint">Collectors sign up at <b>pashvena.com/collection</b>. Approve them above and they get their own collection, shown on the website as <b>"Collection by …"</b>.</p>
    ${COLLS.length?COLLS.map(row).join(""):'<p class="note" style="text-align:left">No collections yet.</p>'}
    <form class="addc" onsubmit="event.preventDefault();addCollector(this)"><input name="dname" required placeholder="Name (e.g. Crewel by Hanan)"><input name="email" required autocapitalize="off" autocomplete="off" placeholder="email or username"><button class="btn btn-dark" type="submit">+ Add collector</button></form></div></div>`};
async function addCollector(f){const name=f.dname.value.trim(),em=toLoginEmail(f.email.value);if(!name||!em)return;await addDesigner(name,em);try{await loadColls();if(!COLLS.some(c=>(c.owners||[]).includes(em))){COLLS.push({id:"c"+Date.now().toString(36),name:name+"'s Collection",by:name,desc:"",cover:"",owners:[em],active:true,created:Date.now()});await collSave()}toast("✓ "+name+" added with their own collection")}catch(e){toast("Couldn't create the collection: "+(e.message||e.code))}adminGo("collections")}
/* new requests show up without refreshing */
setInterval(()=>{if(!["designers","collections"].includes(typeof adminTab!=="undefined"&&adminTab))return;if(document.querySelector(".cedit input:focus,.cedit textarea:focus,.addc input:focus"))return;
  Backend.listRequests(!0).then(L=>{const A=(L||[]).filter(e=>"access"===e.type),n=x=>x.filter(r=>r.status==="New").map(r=>r.id).join();if(n(A)!==n(ACCREQS||[])){ACCREQS=A;adminTab==="collections"?adminCollections():adminDesigners()}}).catch(()=>{})},2e4);
