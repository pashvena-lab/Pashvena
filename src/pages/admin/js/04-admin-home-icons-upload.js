/* Admin → Home icons: upload a picture for each round category icon on the home page */
let ICONS_A=null;
async function icGet(){try{if(Backend.live){const{fs:e,db:t}=Backend.fb,a=await e.getDoc(e.doc(t,"settings","caticons"));return a.exists()?a.data():null}return (demo.col("settings")??[]).find(e=>e.id==="caticons")||null}catch(e){return null}}
function icList(){const cats=allCats();return [["All","All","🛍️"],["Deals","Hot Deals","🔥"],...cats.map(c=>[c,c+"s",""]),["Designer","Designer's",""],["Crewel","Crewel Work","🧵"],["designers","Designers","🎨"],["custom","Design your own","✨"]]}
function icAuto(k){const ps=PRODUCTS.filter(p=>k==="Deals"?(typeof isDeal==="function"&&isDeal(p)):k==="Designer"?p.collection==="designer":k==="Crewel"?/crewel/i.test([p.craft,p.name,p.cat].join(" ")):p.cat===k);for(const p of ps){const u=collImg(p);if(u)return u}return ""}
async function adminIcons(){
  $("#atopx").innerHTML="";
  if(!ICONS_A){$("#atab").innerHTML='<p class="note">Loading…</p>';const d=await icGet();ICONS_A=(d&&d.icons)||{};IC_H=(d&&d.hidden)||[];IC_X=(d&&d.extra)||[];IC_O=(d&&d.order)||[]}
  $("#atab").innerHTML=`<div class="acard" style="max-width:900px"><h3>🔘 Home page icons</h3>
    <p style="font-size:14px;color:#4d3c36">These are the round icons under the posters on pashvena.com. Upload your own picture for any icon to make it look beautiful. <b>Square photos work best</b> (e.g. 600 × 600), with the product in the middle. Icons without an upload use a product photo automatically.</p>
    <p style="font-size:14px;color:#4d3c36;margin-bottom:0">Use <b>🙈 Hide</b> to take an icon off the website, <b>◀ ▶</b> to change the order, and <b>➕ Add a new icon</b> to make your own.</p></div>
  <div class="icgrid">${icAll().map(([k,l,em,x],n,A)=>{const hid=IC_H.includes(k),up=ICONS_A[k]||(x&&x.img),auto=x?"":icAuto(k),src=up||auto;return `<div class="iccard ${hid?"ichid":""}"><span class="icst ${hid?"off":"on"}">${hid?"Hidden":"● Live"}</span><span class="ci">${src?`<img src="${esc(src)}" alt="">`:(em||"🧣")}</span><b>${esc(l)}</b><small>${x?"Your icon · opens "+esc(icToLabel(x.to)):up?"Your picture":src?"Automatic (product photo)":"Automatic"}</small>
    <div class="acts"><label class="sbtn" style="cursor:pointer">${up?"Change picture":"Upload picture"}<input type="file" accept="image/*" hidden onchange="icUp('${esc(k)}',this)"></label>${up&&!x?`<button class="sbtn" onclick="icDel('${esc(k)}')">Remove picture</button>`:""}</div>
    <div class="acts mv"><button class="sbtn" ${n?"":"disabled"} onclick="icMove('${esc(k)}',-1)" aria-label="Move left">◀</button><button class="sbtn ${hid?"golive":""}" onclick="icHide('${esc(k)}')">${hid?"👁 Show":"🙈 Hide"}</button><button class="sbtn" ${n<A.length-1?"":"disabled"} onclick="icMove('${esc(k)}',1)" aria-label="Move right">▶</button></div>
    ${x?`<div class="acts"><button class="sbtn" onclick="icEdit('${esc(k)}')">✏️ Edit</button><button class="sbtn red" id="icx-${esc(k)}" onclick="icRemove('${esc(k)}')">🗑 Delete icon</button></div>`:""}</div>`}).join("")}
    <button class="iccard icadd" onclick="icEdit()"><span class="ci">➕</span><b>Add a new icon</b><small>Your own picture and name</small></button></div>`}
let IC_H=[],IC_X=[],IC_O=[];
function icAll(){const L=icList().map(r=>[r[0],r[1],r[2],null]).concat(IC_X.map(x=>[x.k,x.l,x.em||"⭐",x]));const pos=k=>{const i=IC_O.indexOf(k);return i<0?500+L.findIndex(r=>r[0]===k):i};return L.sort((a,b)=>pos(a[0])-pos(b[0]))}
function icTargets(){return [["cat:","A category…"],...allCats().map(c=>["cat:"+c,c+"s"]),["deals","Hot Deals"],["designers","Designers page"],["collections","Collections page"],["custom","Design your own"],["track","Track your order"],["search","Search for a word"],["url","A web link"]]}
function icToLabel(t){t=String(t||"");const[a,...r]=t.split(":"),v=r.join(":");return a==="cat"?v+"s":a==="search"?"search “"+v+"”":a==="url"?"a link":(icTargets().find(x=>x[0]===a)||["",a])[1]}
async function icHide(k){IC_H=IC_H.includes(k)?IC_H.filter(x=>x!==k):[...IC_H,k];try{await icSave();toast(IC_H.includes(k)?"Icon hidden from the website":"Icon is live again")}catch(e){toast("Couldn't save")}adminIcons()}
async function icMove(k,d){const L=icAll().map(r=>r[0]),i=L.indexOf(k),j=i+d;if(j<0||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]];IC_O=L;try{await icSave()}catch(e){toast("Couldn't save")}adminIcons()}
async function icRemove(k){const b=$("#icx-"+k);if(b&&!b.dataset.sure){b.dataset.sure=1;b.textContent="Tap to confirm";b.className="sbtn redfill";setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent="🗑 Delete icon";b.className="sbtn red"}},3500);return}
  IC_X=IC_X.filter(x=>x.k!==k);IC_H=IC_H.filter(x=>x!==k);IC_O=IC_O.filter(x=>x!==k);delete ICONS_A[k];try{await icSave();toast("Icon deleted")}catch(e){toast("Couldn't save")}adminIcons()}
function icEdit(k){const x=IC_X.find(e=>e.k===k)||{k:"",l:"",to:"",img:""};const[t0,...r0]=String(x.to||"").split(":"),v0=r0.join(":"),sel=t0==="cat"?x.to:t0;
  showModal(`<h3 style="margin-top:0">${k?"Edit icon":"Add a new icon"}</h3>
   <form class="form" onsubmit="icSaveX(event,'${esc(x.k)}')">
    <label>Name under the icon<input name="l" required maxlength="24" value="${esc(x.l)}" placeholder="e.g. Wedding edit"></label>
    <label>When customers tap it, open<select name="to" onchange="this.form.querySelector('.icv').style.display=/^(search|url)$/.test(this.value)?'block':'none'">${icTargets().filter(o=>o[0]!=="cat:").map(o=>`<option value="${esc(o[0])}" ${o[0]===sel?"selected":""}>${esc(o[1])}</option>`).join("")}</select></label>
    <label class="icv" style="display:${/^(search|url)$/.test(sel)?"block":"none"}">Word or link<input name="v" value="${esc(t0==="search"||t0==="url"?v0:"")}" placeholder="e.g. pashmina, or https://…"></label>
    <label>Picture <small>(square works best)</small><input type="file" name="f" accept="image/*"></label>
    ${x.img?`<img src="${esc(x.img)}" alt="" style="width:90px;height:90px;border-radius:50%;object-fit:cover">`:""}
    <button class="btn btn-dark full" type="submit">${k?"Save":"Add icon"}</button></form>`)}
async function icSaveX(ev,k){ev.preventDefault();const f=ev.target,l=f.l.value.trim();if(!l)return;let to=f.to.value;if(/^(search|url)$/.test(to)){const v=f.v.value.trim();if(!v){toast("Please type the word or link");return}if(to==="url"&&!/^https?:\/\//.test(v)){toast("The link must start with https://");return}to+=":"+v}
  let img=(IC_X.find(e=>e.k===k)||{}).img||"";const file=f.f.files&&f.f.files[0];
  if(file){try{img=await new Promise((res,rej)=>{const u=URL.createObjectURL(file),im=new Image;im.onload=()=>{const s=Math.min(im.width,im.height),c=document.createElement("canvas");c.width=c.height=360;c.getContext("2d").drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,360,360);URL.revokeObjectURL(u);res(c.toDataURL("image/jpeg",.85))};im.onerror=rej;im.src=u})}catch(e){toast("Couldn't read that picture");return}}
  if(k){IC_X=IC_X.map(e=>e.k===k?{...e,l,to,img}:e)}else{IC_X=[...IC_X,{k:"x"+Date.now().toString(36),l,to,img}]}
  try{await icSave();closeModal();toast(k?"✓ Icon updated":"✓ Icon added. It's live on the website")}catch(e){toast("Couldn't save")}adminIcons()}
async function icSave(){await Backend.put("settings","caticons",{icons:ICONS_A,hidden:IC_H,extra:IC_X,order:IC_O,updated:Date.now()})}
async function icUp(k,inp){const f=inp.files&&inp.files[0];inp.value="";if(!f)return;toast("Uploading…");try{
  const img=await new Promise((res,rej)=>{const u=URL.createObjectURL(f),im=new Image;im.onload=()=>{const s=Math.min(im.width,im.height),c=document.createElement("canvas");c.width=c.height=360;c.getContext("2d").drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,360,360);URL.revokeObjectURL(u);res(c.toDataURL("image/jpeg",.85))};im.onerror=rej;im.src=u});
  if(IC_X.some(x=>x.k===k)){IC_X=IC_X.map(x=>x.k===k?{...x,img}:x)}else ICONS_A[k]=img;await icSave();toast("✓ Icon saved. It's live on the website")}catch(e){toast("Couldn't save that picture")}adminIcons()}
async function icDel(k){delete ICONS_A[k];try{await icSave();toast("Icon removed")}catch(e){toast("Couldn't save")}adminIcons()}
