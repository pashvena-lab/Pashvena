/* Admin → Banners: posters shown at the top of the website */
async function bnrGetDoc(id){
  if(Backend.live){try{const{fs:e,db:t}=Backend.fb,a=await e.getDoc(e.doc(t,"settings",id));return a.exists()?a.data():null}catch(e){}}
  if(typeof FIREBASE_CONFIG!=="undefined"&&FIREBASE_CONFIG&&Backend.live!==false){try{return await restGet("settings/"+id)}catch(e){}}
  return (demo.col("settings")??[]).find(e=>e.id===id)||null}
let BNA=null,BNIMG={};
async function adminBanners(){
  $("#atopx").innerHTML=`<label class="btn btn-dark" style="display:inline-flex;cursor:pointer">+ Add poster<input type="file" accept="image/*" hidden onchange="bnAdd(this)"></label>`;
  if(!BNA){$("#atab").innerHTML='<p class="note">Loading…</p>';try{const idx=await bnrGetDoc("banners");BNA=((idx&&idx.list)||[]).map(b=>({...b}));
    const imgs=await Promise.all(BNA.map(b=>bnrGetDoc("bnr_"+b.id).then(d=>d&&d.img).catch(()=>null)));BNA.forEach((b,i)=>BNIMG[b.id]=imgs[i]);}catch(e){BNA=[];toast("Couldn't load posters")}}
  const cats=(typeof usedCats==="function"?usedCats():[]),des=(typeof designersList==="function"?designersList():[]);
  const opts=[["","No link (just a picture)"],["cat:All","All products"],["cat:Deals","🔥 Hot deals"],["cat:Designer","✨ Designer's collection"],["cat:Crewel","🧵 Crewel Work"],...(typeof COLLS!=="undefined"?COLLS:[]).map(c=>["cat:C:"+c.id,"📚 "+collTitle(c)]),...cats.map(c=>["cat:"+c,c+"s"]),...des.map(d=>["des:"+d.key,"Designer: "+d.name]),["custom","Design your own (custom request)"]];
  const active=BNA.filter(b=>b.active!==false).length;
  $("#atab").innerHTML=`<div class="acard" style="max-width:820px"><h3>Posters at the top of the website</h3>
    <p style="font-size:14px;color:#4d3c36">Add offer and deal posters. They show at the very top of pashvena.com, change by themselves every few seconds, and customers can swipe left and right. Best size: <b>1600 × 900</b> (landscape, 16:9). Keep important text away from the edges.</p>
    <p style="font-size:13px;color:var(--muted);margin-top:6px">${BNA.length?`${active} of ${BNA.length} poster${BNA.length>1?"s":""} showing on the website.`:"The website is showing 3 built-in Pashvena posters (new arrival suit, design your own, made in Kashmir). As soon as you add your own poster here, yours replace them."}</p></div>
  <div class="bnlist">${BNA.map((b,i)=>`<div class="acard bnrow ${b.active===false?"off":""}">
    <div class="pv">${BNIMG[b.id]?`<img src="${esc(BNIMG[b.id])}" alt="">`:'<small class="note">No image</small>'}</div>
    <div class="f"><div><span class="bnnum">${i+1}</span><b>${b.active===false?"Hidden":"Showing"}</b></div>
      <label>Title (for your reference and screen readers)<input value="${esc(b.title||"")}" placeholder="e.g. Winter sale 20% off" onchange="bnSet(${i},'title',this.value.trim())"></label>
      <label>When a customer taps it, open<select onchange="bnSet(${i},'link',this.value)">${opts.map(([v,l])=>`<option value="${esc(v)}" ${(b.link||"")===v?"selected":""}>${esc(l)}</option>`).join("")}</select></label>
      <div class="acts"><button class="sbtn" onclick="bnSet(${i},'active',${b.active===false})">${b.active===false?"👁 Show":"🙈 Hide"}</button>
        <button class="sbtn" ${i?"":"disabled"} onclick="bnMove(${i},-1)">↑ Up</button><button class="sbtn" ${i<BNA.length-1?"":"disabled"} onclick="bnMove(${i},1)">↓ Down</button>
        <label class="sbtn" style="cursor:pointer">Replace image<input type="file" accept="image/*" hidden onchange="bnAdd(this,${i})"></label>
        <button class="sbtn red" onclick="bnDel(${i})">Delete</button></div></div></div>`).join("")}</div>`}
function bnPrep(file){return new Promise((res,rej)=>{const im=new Image,u=URL.createObjectURL(file);im.onload=()=>{const s=Math.min(1,1600/im.width),c=document.createElement("canvas");c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);let q=.85,d=c.toDataURL("image/jpeg",q);while(d.length>7e5&&q>.4){q-=.1;d=c.toDataURL("image/jpeg",q)}URL.revokeObjectURL(u);res({img:d,ratio:im.width/im.height})};im.onerror=()=>{URL.revokeObjectURL(u);rej()};im.src=u})}
async function bnSaveIdx(){await Backend.put("settings","banners",{list:BNA.map(({id,title,link,active})=>({id,title:title||"",link:link||"",active:active!==false})),updated:Date.now()})}
async function bnAdd(inp,idx){const f=inp.files&&inp.files[0];inp.value="";if(!f)return;toast("Uploading…");
  try{const{img,ratio}=await bnPrep(f);const id=idx!=null?BNA[idx].id:Date.now().toString(36)+uid6();
    await Backend.put("settings","bnr_"+id,{img,updated:Date.now()});BNIMG[id]=img;
    if(idx==null){BNA.push({id,title:"",link:"",active:true});}await bnSaveIdx();
    toast(Math.abs(ratio-16/9)>.25?"✓ Saved. Tip: this picture isn't 16:9, so its edges will be cut. 1600 × 900 fits best.":"✓ Poster saved. It's live on the website",5e3);adminBanners()}
  catch(e){console.warn(e);toast("Couldn't save that poster. Try a smaller picture.")}}
async function bnSet(i,k,v){BNA[i][k]=v;try{await bnSaveIdx();toast("✓ Saved")}catch(e){toast("Couldn't save")}adminBanners()}
async function bnMove(i,d){const j=i+d;if(j<0||j>=BNA.length)return;[BNA[i],BNA[j]]=[BNA[j],BNA[i]];try{await bnSaveIdx()}catch(e){toast("Couldn't save")}adminBanners()}
async function bnDel(i){const b=BNA[i];if(!b||!confirm("Delete this poster from the website?"))return;BNA.splice(i,1);try{await bnSaveIdx();await Backend.del("settings","bnr_"+b.id);delete BNIMG[b.id];toast("Poster deleted")}catch(e){toast("Couldn't delete")}adminBanners()}
