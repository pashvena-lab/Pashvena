/* Category pictures set by admin (Home icons) also show when picking a category */
var CATICONS_W={};
async function ciGetDoc(id){try{if(Backend.live){const{fs:e,db:t}=Backend.fb,a=await e.getDoc(e.doc(t,"settings",id));return a.exists()?a.data():null}}catch(e){}
  try{if(typeof FIREBASE_CONFIG!=="undefined"&&FIREBASE_CONFIG&&Backend.live!==false)return await restGet("settings/"+id)}catch(e){}
  try{return (demo.col("settings")??[]).find(e=>e.id===id)||null}catch(e){return null}}
function catPic(c){const u=CATICONS_W[c];if(u)return `<img src="${esc(u)}" alt="" style="width:100%;height:100%;object-fit:cover;display:block">`;
  const p=PRODUCTS.find(p=>p.cat===c&&(p.colors||[]).some(x=>(x.media||[]).some(m=>m.type!=="video"&&m.url)));if(p){const m=p.colors.flatMap(x=>x.media||[]).find(m=>m.type!=="video"&&m.url);return `<img src="${esc(m.url)}" alt="" style="width:100%;height:100%;object-fit:cover;display:block">`}return""}
setTimeout(()=>ciGetDoc("caticons").then(d=>{CATICONS_W=(d&&d.icons)||{}}).catch(()=>{}),800);
