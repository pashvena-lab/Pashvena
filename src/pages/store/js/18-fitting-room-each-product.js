/* Fitting room: each product's model photo, tap through to compare */
var FIT={id:null};
function fitList(){return sortP(PRODUCTS.filter(p=>isLive(p)&&p.modelImg))}
function fitOpen(id){FIT.id=id;let m=document.getElementById("fitroom");if(!m){m=document.createElement("div");m.id="fitroom";m.setAttribute("role","dialog");m.setAttribute("aria-label","Fitting room");document.body.appendChild(m);
  m.addEventListener("click",e=>{if(e.target===m)fitClose()});document.addEventListener("keydown",e=>{if(e.key==="Escape")fitClose()})}
  fitRender();m.classList.add("on");document.body.style.overflow="hidden"}
function fitClose(){const m=document.getElementById("fitroom");m&&m.classList.remove("on");document.body.style.overflow=""}
function fitRender(){const m=document.getElementById("fitroom");if(!m)return;const L=fitList(),p=byId(FIT.id)||L[0];if(!p)return;
  m.innerHTML=`<div class="fitbox"><div class="fith"><div><small>Fitting room</small><b>${esc(p.name)}</b></div><button onclick="fitClose()" aria-label="Close">✕</button></div>
  <div class="fitmain"><img src="${esc(p.modelImg)}" alt="${esc(p.name)} on a model"></div>
  <div class="fitinfo"><span class="fitp">${money(priceOf(p))}</span><button class="btn btn-dark" onclick="fitClose();openProduct('${p.id}')">View &amp; buy</button></div>
  ${L.length>1?`<div class="fitstrip">${L.map(q=>`<button class="${q.id===p.id?"on":""}" onclick="FIT.id='${q.id}';fitRender()" aria-label="${esc(q.name)}"><img src="${esc(q.modelImg)}" alt=""><span>${esc(q.name)}</span></button>`).join("")}</div>`:""}</div>`;
  const on=m.querySelector(".fitstrip .on");on&&on.scrollIntoView({inline:"center",block:"nearest"})}
