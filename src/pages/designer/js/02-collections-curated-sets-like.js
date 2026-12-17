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
function collPickHTML(){const L=myColls();if(!L.length)return"";if(W&&W.coll===undefined&&IS_DES())W.coll=L[0].id;return `<label>Collection <small>(optional)</small><select name="coll"><option value="">None</option>${L.map(c=>`<option value="${esc(c.id)}" ${W&&W.coll===c.id?"selected":""}>${esc(collTitle(c))}</option>`).join("")}</select></label>`}

loadColls();
