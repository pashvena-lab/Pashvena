/* Collections: curated sets like "Winter Edit by Chandni". Stored in settings/collections; managed in admin; collectors pick one when uploading. */
let COLLS=[];
async function collGet(){try{if(typeof FIREBASE_CONFIG!=="undefined"&&FIREBASE_CONFIG){try{const d=await restGet("settings/collections");if(d)return d}catch(e){}}
  if(Backend.live){const{fs:e,db:t}=Backend.fb,a=await e.getDoc(e.doc(t,"settings","collections"));return a.exists()?a.data():null}
  return (demo.col("settings")??[]).find(e=>e.id==="collections")||null}catch(e){return null}}
async function loadColls(){const d=await collGet();COLLS=((d&&d.list)||[]).map(c=>({...c,owners:(c.owners||[]).map(x=>String(x).toLowerCase())}));return COLLS}
function collImg(p){return(((p&&p.colors)||[]).flatMap(c=>c.media||[]).find(m=>m&&m.type!=="video"&&m.url)||{}).url||""}
function collById(id){return COLLS.find(c=>c.id===id)}
function collTitle(c){c=typeof c==="string"?collById(c.replace(/^C:/,"")):c;return c?(c.name+(c.by?" by "+c.by:"")):"Collection"}
function myColls(){const me=(Backend.user?.email||"").toLowerCase(),des=typeof IS_DES==="function"&&IS_DES();return COLLS.filter(c=>c.active!==false&&(!des||(c.owners||[]).includes(me)))}
function collPickHTML(){const L=myColls();if(!L.length)return"";return `<label>Collection <small>(optional)</small><select name="coll"><option value="">None</option>${L.map(c=>`<option value="${esc(c.id)}" ${W&&W.coll===c.id?"selected":""}>${esc(collTitle(c))}</option>`).join("")}</select></label>`}

async function collSave(){if(JSON.stringify(COLLS).length>9e5)throw new Error("Too much data: use smaller cover photos.");await Backend.put("settings","collections",{list:COLLS.map(({id,name,by,desc,cover,owners,active,created})=>({id,name:name||"",by:by||"",desc:desc||"",cover:cover||"",owners:owners||[],active:active!==false,created:created||Date.now()})),updated:Date.now()})}
let COLL_LOADED=!1;
async function adminCollections(){
  $("#atopx").innerHTML='<button class="btn btn-dark" onclick="collNew()">+ New collection</button>';
  if(!COLL_LOADED){$("#atab").innerHTML='<p class="note">Loading…</p>';await loadColls();COLL_LOADED=!0}
  const team=(TEAM&&TEAM.emails)||[],nm=e=>(TEAM.names||{})[e]||e;
  const cnt=c=>PRODUCTS.filter(p=>p.coll===c.id).length,live=c=>PRODUCTS.filter(p=>p.coll===c.id&&isLive(p)).length;
  $("#atab").innerHTML=`<div class="acard" style="max-width:860px"><h3>📚 Collections</h3>
    <p style="font-size:14px;color:#4d3c36">Curated sets shown on the website, for example <b>"Winter Edit"</b> by <b>Chandni</b>. Customers see a <b>Collections</b> row on the home page and can open each one.</p>
    <p style="font-size:13px;color:var(--muted);margin-top:6px"><b>Collectors:</b> they create a login at <b>pashvena.com/collection</b>, and their request appears in <b>🔔 Waiting for access</b> above. Approve them and they get their own collection. Their uploads come to you for approval like any designer product. You can also put any product into a collection yourself when you add or edit it.</p></div>
  <div class="collad">${COLLS.length?COLLS.map((c,i)=>`<div class="acard row ${c.active===false?"off":""}">
    <div class="cvr">${(c.cover||(PRODUCTS.find(p=>p.coll===c.id)&&collImg(PRODUCTS.find(p=>p.coll===c.id))))?`<img src="${esc(c.cover||collImg(PRODUCTS.find(p=>p.coll===c.id)))}" alt="">`:"🧺"}</div>
    <div class="f">
      <div><b style="font-size:17px">${esc(c.name||"Untitled")}</b>${c.by?` <i style="color:#9a7a3c">by ${esc(c.by)}</i>`:""} · <small>${live(c)} live${cnt(c)>live(c)?` · ${cnt(c)-live(c)} waiting/hidden`:""} · ${c.active===false?"Hidden":"Showing"}</small></div>
      <div class="two"><label>Collection name<input value="${esc(c.name||"")}" onchange="collSet(${i},'name',this.value.trim())" placeholder="e.g. Winter Edit"></label>
      <label>Curated by<input value="${esc(c.by||"")}" onchange="collSet(${i},'by',this.value.trim())" placeholder="e.g. Chandni"></label></div>
      <label>Short description<textarea rows="2" onchange="collSet(${i},'desc',this.value.trim())" placeholder="What makes this collection special">${esc(c.desc||"")}</textarea></label>
      <label>Who can upload to it (collectors / designers)${team.length?`<span class="ownchips">${team.map(e=>`<label><input type="checkbox" ${(c.owners||[]).includes(e)?"checked":""} onchange="collOwner(${i},'${esc(e)}',this.checked)"> ${esc(nm(e))}</label>`).join("")}</span>`:`<small>No designers/collectors yet. Add them in 🎨 Designers first.</small>`}</label>
      <div class="acts"><button class="sbtn" onclick="collSet(${i},'active',${c.active===false})">${c.active===false?"👁 Show":"🙈 Hide"}</button>
        <label class="sbtn" style="cursor:pointer">🖼 Cover photo<input type="file" accept="image/*" hidden onchange="collCoverUp(${i},this)"></label>
        ${c.cover?`<button class="sbtn" onclick="collSet(${i},'cover','')">Use product photos as cover</button>`:""}
        <button class="sbtn" onclick="window.open('/#shop','_blank')">↗ View website</button>
        <button class="sbtn red" onclick="collDel(${i})">Delete</button></div>
    </div></div>`).join(""):'<div class="acard"><p class="note">No collections yet. Tap <b>+ New collection</b>.</p></div>'}</div>`}
async function collNew(){const name=prompt("Collection name (e.g. Winter Edit)");if(!name)return;const by=prompt("Curated by (e.g. Chandni). Leave empty for Pashvena")||"";COLLS.push({id:"c"+Date.now().toString(36),name:name.trim(),by:by.trim(),desc:"",cover:"",owners:[],active:true,created:Date.now()});try{await collSave();toast("✓ Collection created")}catch(e){toast("Couldn't save: "+(e.message||e.code))}adminCollections()}
async function collSet(i,k,v){COLLS[i][k]=v;try{await collSave();toast("✓ Saved")}catch(e){toast("Couldn't save: "+(e.message||e.code))}adminCollections()}
async function collOwner(i,email,on){const o=new Set(COLLS[i].owners||[]);on?o.add(email):o.delete(email);COLLS[i].owners=[...o];try{await collSave();toast(on?"✓ They can now upload to this collection":"✓ Removed")}catch(e){toast("Couldn't save")}adminCollections()}
async function collCoverUp(i,inp){const f=inp.files&&inp.files[0];inp.value="";if(!f)return;try{COLLS[i].cover=await blobToDataURL(await shrink(f,700,.78,9e4));await collSave();toast("✓ Cover saved")}catch(e){toast("Couldn't save the cover")}adminCollections()}
async function collDel(i){const c=COLLS[i];if(!c||!confirm(`Delete the collection "${c.name}"? Its products stay in the shop, just without this collection.`))return;COLLS.splice(i,1);try{await collSave();toast("Collection deleted")}catch(e){toast("Couldn't delete")}adminCollections()}
loadColls();
