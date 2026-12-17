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

function collItems(c){return PRODUCTS.filter(p=>isLive(p)&&p.coll===c.id)}
function liveColls(){return COLLS.filter(c=>c.active!==false&&collItems(c).length)}
function collKeys(){return liveColls().map(c=>"C:"+c.id)}
function collCover(c){const ims=[];if(c.cover)ims.push(c.cover);for(const p of collItems(c)){const u=(typeof railImgs==="function"?railImgs(p,0):[])[0];if(u&&!ims.includes(u))ims.push(u);if(ims.length>=3)break}return ims}
function renderColls(){const h=document.getElementById("colls");if(!h)return;const L=liveColls();if(!L.length){h.innerHTML="";h._k="";return}
  const html=`<h3>Collections <small>curated by our collectors</small></h3><div class="collrow">${L.map(c=>{const ims=collCover(c),n=collItems(c).length;return `<button class="collcard ${shopCat==="C:"+c.id?"on":""}" onclick="go('shop','C:${esc(c.id)}')"><div class="cv ${ims.length<3?"one":""}">${(ims.length<3?ims.slice(0,1):ims).map(u=>`<img src="${esc(u)}" alt="" loading="lazy" decoding="async">`).join("")||'<div style="height:100%;display:grid;place-items:center;font-size:40px">🧺</div>'}</div><div class="tx"><b>${esc(c.name)}</b>${c.by?`<i>by ${esc(c.by)}</i>`:""}<small>${n} piece${n>1?"s":""}${c.desc?" · "+esc(String(c.desc).slice(0,70)):""}</small></div></button>`}).join("")}</div>`;
  if(h._k!==html){h._k=html;h.innerHTML=html}}
(function(){const m=document.getElementById("main"),c=document.getElementById("catc");if(m&&!document.getElementById("colls")){const d=document.createElement("div");d.id="colls";d.className="colls";c&&c.nextSibling?m.insertBefore(d,c.nextSibling):m.insertBefore(d,m.firstChild)}
  const r0=render;render=function(){const x=r0.apply(this,arguments);try{renderColls()}catch(e){console.warn(e)}return x};
  const page=/^\/collections/i.test(location.pathname);if(page)document.body.classList.add("collpage");
  loadColls().then(()=>{if(COLLS.length)render();if(page){const go2=()=>{const h=document.getElementById("colls");if(h&&h.firstChild){window.scrollTo({top:h.getBoundingClientRect().top+scrollY-70,behavior:"smooth"})}else setTimeout(go2,400)};setTimeout(go2,600)}})})();
