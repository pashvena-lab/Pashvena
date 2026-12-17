/* Your fitting room: upload your photo once, tap any piece to see it on you */
var FS={photo:"",pid:null,busy:!1,looks:[],msg:"",cat:"All"};
function fsItems(){return sortP(PRODUCTS.filter(p=>isLive(p)&&tryGarment(p)))}
function fsShow(){const on=TRYON.ready;document.querySelectorAll(".navFit").forEach(a=>a.style.display=on?"":"none");
  const c=document.getElementById("catc");let b=document.getElementById("fsband");
  if(on&&c&&!b){c.insertAdjacentHTML("afterend",`<div id="fsband" class="wrap"><button onclick="fsOpen()"><span class="fsic">📸</span><span><b>Your fitting room</b><small>Upload your photo and see our pieces on you</small></span><em>Try now ›</em></button></div>`)}
  if(!on&&b)b.remove()}
(function(){const r0=render;render=function(){const x=r0.apply(this,arguments);try{fsShow()}catch(e){}return x}})();
setTimeout(()=>{try{fsShow()}catch(e){}},1500);
function fsOpen(){if(location.hash!=="#fitting")history.replaceState(null,"","#fitting");let m=document.getElementById("fsroom");if(!m){m=document.createElement("div");m.id="fsroom";m.setAttribute("role","dialog");m.setAttribute("aria-label","Your fitting room");document.body.appendChild(m)}
  fsRender();m.classList.add("on");document.body.style.overflow="hidden"}
function fsClose(){if(FS.busy)return;const m=document.getElementById("fsroom");m&&m.classList.remove("on");document.body.style.overflow="";if(location.hash==="#fitting")history.replaceState(null,"",location.pathname+location.search)}
function fsRender(){const m=document.getElementById("fsroom");if(!m)return;const login=!!Backend.user,L=fsItems(),cats=["All",...new Set(L.map(p=>p.cat))],show=FS.cat==="All"?L:L.filter(p=>p.cat===FS.cat),cur=byId(FS.pid);
  let stage;
  if(!login)stage=`<div class="fsempty"><div class="fsbig">📸</div><b>See our pieces on you</b><p>Log in (free), add one photo of yourself, then tap any shawl, suit or pheran to see how it looks on you.</p><button class="btn btn-dark" onclick="fsClose();openAuth&&openAuth()">Log in to start</button></div>`;
  else if(!FS.photo)stage=`<label class="fsup"><span class="fsbig">📷</span><b>Step 1: add your photo</b><small>Full body, standing straight, good light, plain background works best.</small><span class="btn btn-dark">Choose a photo</span><input type="file" accept="image/*" hidden onchange="fsPick(this)"></label>
    <label class="trychk"><input type="checkbox" id="fsOk" ${FS.ok?"checked":""} onchange="FS.ok=this.checked"> This is my own photo and I'm 18 or older.</label>`;
  else if(FS.busy)stage=`<div class="fsstage"><img src="${FS.photo}" alt="" class="fsdim"><div class="fsover"><div class="tryspin"></div><b>Dressing you in<br>${esc(cur?cur.name:"")}…</b><small>About 10 to 20 seconds</small></div></div>`;
  else{const last=FS.looks.find(l=>l.pid===FS.pid);stage=`<div class="fsstage">${last?`<img src="${last.img}" alt="You wearing ${esc(cur.name)}">`:`<img src="${FS.photo}" alt="Your photo">`}
    ${last?`<div class="fscap"><b>${esc(cur.name)}</b><span>${money(priceOf(cur))}</span></div>`:`<div class="fscap"><b>Step 2: tap a piece below</b><span>to see it on you</span></div>`}</div>
    ${last?`<div class="tryacts"><a class="btn btn-line" href="${last.img}" download="pashvena-${esc(cur.id)}.jpg">⬇ Save</a><button class="btn btn-dark" onclick="fsClose();openProduct('${cur.id}')">Buy this</button></div>`:""}
    <button class="trylink" onclick="FS.photo='';FS.looks=[];FS.pid=null;fsRender()">Change my photo</button>`}
  const pick=login&&FS.photo?`<div class="fspick"><div class="fscats">${cats.map(c=>`<button class="${c===FS.cat?"on":""}" onclick="FS.cat='${esc(c)}';fsRender()">${esc(c==="All"?"All":c+"s")}</button>`).join("")}</div>
    <div class="fsgrid">${show.map(p=>{const done=FS.looks.some(l=>l.pid===p.id);return `<button class="${p.id===FS.pid?"on":""}" ${FS.busy?"disabled":""} onclick="fsTry('${p.id}')"><img src="${esc(done?FS.looks.find(l=>l.pid===p.id).img:tryGarment(p))}" alt=""><span>${esc(p.name)}</span>${done?"<i>✓ on you</i>":""}</button>`}).join("")||"<p>No pieces yet.</p>"}</div></div>`:"";
  m.innerHTML=`<div class="fswin"><div class="fith"><div><small>Pashvena</small><b>Your fitting room</b></div>${FS.busy?"":`<button onclick="fsClose()" aria-label="Close">✕</button>`}</div>
   <div class="fsbody">${FS.msg?`<div class="tryerr">${esc(FS.msg)}</div>`:""}${stage}${pick}<p class="trynote">AI preview. Your photo is only used to make your pictures and isn't saved. ${TRYON.limit} tries per day.</p></div></div>`;FS.msg=""}
async function fsPick(inp){const f=inp.files&&inp.files[0];if(!f)return;if(!(document.getElementById("fsOk")||{}).checked){FS.msg="Please tick the box to confirm it's your own photo.";inp.value="";return fsRender()}
  try{FS.photo=await blobToDataURL(await shrink(f,1024,.85,9e5));FS.looks=[];FS.pid=null}catch(e){FS.msg="Couldn't read that photo. Please try another one."}fsRender()}
async function fsTry(id){if(FS.busy)return;FS.pid=id;if(FS.looks.some(l=>l.pid===id))return fsRender();const p=byId(id);FS.busy=!0;fsRender();
  try{const idToken=Backend.fb&&Backend.fb.auth&&Backend.fb.auth.currentUser?await Backend.fb.auth.currentUser.getIdToken():"";
    const r=await fetch("/api/tryon",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({idToken,person:FS.photo,garment:tryGarment(p),product:p.name})});
    const j=await r.json().catch(()=>({}));if(r.ok&&j.image)FS.looks.unshift({pid:id,img:j.image});else FS.msg=(j.error||"Something went wrong. Please try again.")+(j.detail&&Backend.user&&/pashvena@gmail\.com/i.test(Backend.user.email||"")?" [Google says: "+j.detail+"]":"")}
  catch(e){FS.msg="No internet connection. Please try again."}FS.busy=!1;fsRender()}
if(location.hash==="#fitting")setTimeout(()=>TRYON.ready&&fsOpen(),1800);
/* product page "Try it on me" now opens the fitting room with that piece */
tryOpen=function(id){typeof fitClose==="function"&&fitClose();FS.pid=id;fsOpen();if(FS.photo&&Backend.user)fsTry(id)};
