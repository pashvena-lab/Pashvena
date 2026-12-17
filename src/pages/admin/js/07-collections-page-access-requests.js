/* Collections page: access requests on top, and a people list below to change role, rename or remove */
(function(){const c0=adminCollections;let last=0;adminCollections=async function(){const x=await c0.apply(this,arguments);try{accCardOnDesigners();peopleCard()}catch(e){console.warn(e)}
  if(Date.now()-last>15e3){last=Date.now();Backend.listRequests(!0).then(L=>{ACCREQS=(L||[]).filter(e=>"access"===e.type);if(adminTab==="collections")accCardOnDesigners()}).catch(e=>console.warn(e))}return x}})();
function isCollector(e){return COLLS.some(c=>(c.owners||[]).includes(e))}
function peopleCard(){const t=$("#atab");if(!t||adminTab!=="collections")return;let c=document.getElementById("peoplecard");if(c)c.remove();
  const L=(TEAM.emails||[]),nm=e=>(TEAM.names||{})[e]||accLogin(e);
  c=document.createElement("div");c.className="acard";c.id="peoplecard";c.style.maxWidth="860px";
  c.innerHTML=`<h3>👥 Approved designers &amp; collectors (${L.length})</h3><p style="font-size:13px;color:var(--muted);margin-bottom:8px">Everyone who can log in at pashvena.com/designer or /collection. Change their role, rename them or remove access any time. Removing access keeps their approved products on the website.</p>
  ${L.length?L.map(e=>{const col=isCollector(e),mine=COLLS.filter(x=>(x.owners||[]).includes(e));return `<div class="ocard" style="margin-bottom:8px"><div><b style="font-size:15px">${esc(nm(e))}</b> <span class="appr ${col?"p":""}" style="margin-left:4px">${col?"📚 Collector":"🎨 Designer"}</span><br>
    <small style="color:var(--muted)">Login: <b>${esc(accLogin(e))}</b>${mine.length?" · Collections: "+mine.map(x=>esc(x.name)).join(", "):""}</small>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">
      <button class="sbtn" onclick="pplRename('${esc(e)}')">✏️ Rename</button>
      ${col?`<button class="sbtn" onclick="pplRole('${esc(e)}','designer')">↔ Make Designer</button>`:`<button class="sbtn" onclick="pplRole('${esc(e)}','collector')">↔ Make Collector</button>`}
      <button class="sbtn red" onclick="pplRemove('${esc(e)}')">Remove access</button></div></div></div>`}).join(""):'<p class="note" style="text-align:left">Nobody yet. Approve a request above, or add people in 🎨 Designers.</p>'}`;
  t.appendChild(c)}
async function pplRename(e){const old=(TEAM.names||{})[e]||"",n=prompt("New name",old);if(!n||n.trim()===old)return;try{TEAM=await Backend.saveTeam({emails:TEAM.emails,names:{...TEAM.names,[e]:n.trim()},keys:TEAM.keys});let ch=0;COLLS.forEach(x=>{if((x.owners||[]).includes(e)&&x.by===old){x.by=n.trim();if(x.name===old+"'s Collection")x.name=n.trim()+"'s Collection";ch=1}});ch&&await collSave();toast("✓ Renamed")}catch(err){toast("Couldn't save: "+(err.message||err.code))}adminCollections()}
async function pplRole(e,role){const n=(TEAM.names||{})[e]||accLogin(e);try{if(role==="collector"){if(!isCollector(e)){COLLS.push({id:"c"+Date.now().toString(36),name:n+"'s Collection",by:n,desc:"",cover:"",owners:[e],active:true,created:Date.now()})}}else{if(!confirm(`Make ${n} a Designer? They'll stop uploading to their collection(s). The collections and products stay.`))return;COLLS.forEach(x=>{x.owners=(x.owners||[]).filter(o=>o!==e)})}await collSave();toast(role==="collector"?"✓ Now a Collector with their own collection":"✓ Now a Designer")}catch(err){toast("Couldn't save: "+(err.message||err.code))}adminCollections()}
async function pplRemove(e){await removeDesigner(e);if(!(TEAM.emails||[]).includes(e)){COLLS.forEach(x=>{x.owners=(x.owners||[]).filter(o=>o!==e)});try{await collSave()}catch(err){}}adminGo("collections")}
