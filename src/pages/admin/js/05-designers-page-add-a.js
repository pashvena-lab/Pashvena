/* Designers page: add a person as Designer or Collector, and show collections next to designers */
async function addPerson(f){const name=f.dname.value.trim(),em=toLoginEmail(f.email.value),role=f.role?f.role.value:"designer";if(!name||!em)return;
  await addDesigner(name,em);
  if(role==="collector"){try{await loadColls();if(!COLLS.some(c=>(c.owners||[]).includes(em))){COLLS.push({id:"c"+Date.now().toString(36),name:name+"'s Collection",by:name,desc:"",cover:"",owners:[em],active:true,created:Date.now()});await collSave()}toast("✓ "+name+" added as a collector with their own collection");}catch(e){toast("Added, but couldn't create the collection: "+(e.message||e.code))}}
  adminDesigners()}
(function(){const ad0=adminDesigners;adminDesigners=function(){const x=ad0.apply(this,arguments);try{collCardOnDesigners()}catch(e){console.warn(e)}return x}})();
async function collCardOnDesigners(){if(!COLLS.length)await loadColls();const t=$("#atab");if(!t||adminTab!=="designers")return;let c=document.getElementById("dcollcard");if(c)c.remove();
  const nm=e=>(TEAM.names||{})[e]||e,live=x=>PRODUCTS.filter(p=>p.coll===x.id&&isLive(p)).length,wait=x=>PRODUCTS.filter(p=>p.coll===x.id&&!isLive(p)).length;
  c=document.createElement("div");c.className="acard";c.id="dcollcard";
  c.innerHTML=`<h3>📚 Collections (${COLLS.length})</h3><p style="font-size:14px;color:#4d3c36;margin-bottom:10px">Each collection belongs to someone, for example <b>"Chandni's Collection"</b>. Products put in a collection show on the website under <b>Collections</b> as that person's collection.</p>
  ${COLLS.length?COLLS.map(x=>{const img=x.cover||collImg(PRODUCTS.find(p=>p.coll===x.id));return `<div class="pendcard" style="align-items:center"><div class="ph" style="width:64px;height:64px;border-radius:50%;overflow:hidden;background:var(--cream);display:grid;place-items:center;font-size:26px">${img?`<img src="${esc(img)}" alt="" style="width:100%;height:100%;object-fit:cover">`:"📚"}</div>
    <div style="flex:1"><b style="font-size:16px">${esc(x.name)}</b>${x.by?` <i style="color:#9a7a3c">by ${esc(x.by)}</i>`:""}<br><small style="color:var(--muted)">${(x.owners||[]).length?"Uploads: "+(x.owners||[]).map(e=>esc(nm(e))).join(", "):"No uploader yet"} · ${live(x)} live${wait(x)?" · "+wait(x)+" waiting":""}${x.active===false?" · Hidden":""}</small></div>
    <button class="sbtn" onclick="adminGo('collections')">Manage</button></div>`}).join(""):'<p class="note" style="text-align:left">No collections yet. Add a person above as <b>Collector</b>, or create one in 📚 Collections.</p>'}
  <div style="margin-top:10px"><button class="btn btn-line" onclick="adminGo('collections')">+ New collection / manage all</button></div>`;
  t.appendChild(c)}
