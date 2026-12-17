/* Try it on yourself: customer photo + product photo -> Gemini (via /api/tryon) */
var TRYON={ready:!1,limit:5,id:null,photo:"",busy:!1,out:""};
fetch("/api/tryon").then(r=>r.ok?r.json():null).then(j=>{if(j&&j.ready&&(j.billing||/[?&]tryon=1/.test(location.search))){TRYON.ready=!0;TRYON.limit=j.limit||5;try{render()}catch(e){}}}).catch(()=>{});
if(/[?&]tryon=1/.test(location.search))TRYON.ready=!0;
function tryGarment(p){const u=(typeof railImgs==="function"&&railImgs(p)[0])||((p.colors||[]).flatMap(c=>c.media||[]).find(m=>m.type!=="video"&&m.url)||{}).url||"";return u}
function tryBtnHTML(p){return TRYON.ready&&tryGarment(p)?`<button class="trybtn" onclick="tryOpen('${p.id}')">📸 Try it on me</button>`:""}
function tryOpen(id){TRYON.id=id;TRYON.out="";let m=document.getElementById("trybox");if(!m){m=document.createElement("div");m.id="trybox";m.setAttribute("role","dialog");m.setAttribute("aria-label","Try it on");document.body.appendChild(m);m.addEventListener("click",e=>{if(e.target===m&&!TRYON.busy)tryClose()})}
  typeof fitClose==="function"&&fitClose();tryRender();m.classList.add("on");document.body.style.overflow="hidden"}
function tryClose(){const m=document.getElementById("trybox");m&&m.classList.remove("on");document.body.style.overflow=""}
function tryRender(msg){const m=document.getElementById("trybox"),p=byId(TRYON.id);if(!m||!p)return;const g=tryGarment(p),login=!!(Backend.user);
  let body;
  if(TRYON.busy)body=`<div class="tryload"><div class="tryspin"></div><b>Creating your look…</b><small>This usually takes 10 to 20 seconds. Please keep this page open.</small></div>`;
  else if(TRYON.out)body=`<div class="tryres"><img src="${TRYON.out}" alt="You wearing ${esc(p.name)}"></div><p class="trynote">AI preview. Colours and fit may look slightly different in real life.</p>
    <div class="tryacts"><a class="btn btn-line" href="${TRYON.out}" download="pashvena-try-on.jpg">⬇ Save</a><button class="btn btn-dark" onclick="tryClose();openProduct('${p.id}')">Buy this</button></div><button class="trylink" onclick="TRYON.out='';TRYON.photo='';tryRender()">Try another photo</button>`;
  else if(!login)body=`<p class="trytxt">Please log in first. It's free and takes a few seconds.</p><button class="btn btn-dark full" onclick="tryClose();openAuth&&openAuth()">Log in</button>`;
  else body=`<div class="trypair"><div><small>Your photo</small><label class="tryup">${TRYON.photo?`<img src="${TRYON.photo}" alt="">`:`<span>📷<b>Add your photo</b><i>Full body, standing,<br>good light</i></span>`}<input type="file" accept="image/*" hidden onchange="tryPick(this)"></label></div><div class="tryplus">+</div><div><small>This piece</small><div class="trygar"><img src="${esc(g)}" alt=""></div></div></div>
    <label class="trychk"><input type="checkbox" id="tryOk"> This is my own photo and I'm 18 or older.</label>
    <button class="btn btn-dark full" ${TRYON.photo?"":"disabled"} onclick="tryGo()">✨ Show me wearing it</button>
    <p class="trynote">Your photo is only used to make this picture. We don't save it. ${TRYON.limit} tries per day.</p>`;
  m.innerHTML=`<div class="trywin"><div class="fith"><div><small>Try it on</small><b>${esc(p.name)}</b></div>${TRYON.busy?"":`<button onclick="tryClose()" aria-label="Close">✕</button>`}</div><div class="trybody">${msg?`<div class="tryerr">${esc(msg)}</div>`:""}${body}</div></div>`}
async function tryPick(inp){const f=inp.files&&inp.files[0];if(!f)return;try{TRYON.photo=await blobToDataURL(await shrink(f,1024,.85,9e5));tryRender()}catch(e){tryRender("Couldn't read that photo. Please try another one.")}}
async function tryGo(){if(!document.getElementById("tryOk").checked)return tryRender("Please tick the box to confirm it's your own photo.");
  const p=byId(TRYON.id);TRYON.busy=!0;tryRender();
  try{const idToken=Backend.fb&&Backend.fb.auth&&Backend.fb.auth.currentUser?await Backend.fb.auth.currentUser.getIdToken():"";
    const r=await fetch("/api/tryon",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({idToken,person:TRYON.photo,garment:tryGarment(p),product:p.name})});
    const j=await r.json().catch(()=>({}));TRYON.busy=!1;if(r.ok&&j.image){TRYON.out=j.image;tryRender()}else tryRender(j.error||"Something went wrong. Please try again.")}
  catch(e){TRYON.busy=!1;tryRender("No internet connection. Please try again.")}}
(function(){const f0=typeof fitRender==="function"&&fitRender;if(f0)fitRender=function(){const x=f0.apply(this,arguments);try{const p=byId(FIT.id);const i=document.querySelector("#fitroom .fitinfo");if(TRYON.ready&&p&&i&&!i.querySelector(".trybtn"))i.insertAdjacentHTML("beforeend",`<button class="trybtn" onclick="tryOpen('${p.id}')">📸 On me</button>`)}catch(e){}return x}})();
