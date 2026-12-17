/* v3: open a collection or a designer to see their products by category */
var DOPEN="";
isCollProd=function(p){if(!p)return!1;const em=emOf(p);if(em&&isCollector(em))return!0;return!!p.coll&&p.collection!=="designer"};
function collProds(c){const ow=c.owners||[];return PRODUCTS.filter(p=>!p.custom&&(p.coll===c.id||(!p.coll&&ow.includes(emOf(p)))))}
function prodsByCat(L,empty){if(!L.length)return `<p class="note" style="text-align:left;margin:4px 0">${empty}</p>`;const g={};L.forEach(p=>(g[p.cat||"Other"]||=[]).push(p));
  return Object.keys(g).sort().map(k=>`<div class="pcat"><div class="pch">${esc(k)}s <small>(${g[k].length})</small></div>${g[k].sort((a,b)=>(b.created||0)-(a.created||0)).map(p=>`<div class="prow"><div class="ci">${coverHTML(p,0)}</div><div class="cm"><b>${esc(p.name)}</b><br><small>${inr(p.price)}${p.coll&&p.collection==="designer"&&!isCollector(emOf(p))&&typeof collById==="function"&&collById(p.coll)?" · 📚 "+esc(collById(p.coll).name):""}</small> ${isPending(p)?'<span class="appr p">⏳ Waiting</span>':apprTagA(p)}</div>
    <div class="ca"><button class="sbtn" onclick="startWizard('${p.id}')">Edit</button>${isPending(p)||p.approval==="rejected"?`<button class="sbtn" onclick="approveDesign('${p.id}')">Approve</button>`:`<button class="sbtn" onclick="toggleHidden('${p.id}').then(renderAdmin)">${p.hidden?"Show":"Hide"}</button>`}</div></div>`).join("")}</div>`).join("")}
/* Collections: Open shows products by category, details are tucked under ⚙️ */
(function(){const a0=adminCollections;adminCollections=async function(){const x=await a0.apply(this,arguments);
  document.querySelectorAll(".collv2 .crow").forEach(r=>{const b=r.querySelector(".ca .sbtn");if(b&&/Edit|Close/.test(b.textContent))b.textContent=/Close/.test(b.textContent)?"Close":"📂 Open"});
  const ed=document.querySelector(".collv2 .cedit");if(ed){const c=COLLS.find(c=>c.id===COLL_OPEN);if(c){const L=collProds(c);
    const d=document.createElement("details");d.className="csets";d.innerHTML="<summary>⚙️ Edit collection details</summary>";while(ed.firstChild)d.appendChild(ed.firstChild);
    ed.innerHTML=`<div class="ptitle">Products (${L.length})</div>${prodsByCat(L,"No products yet. When "+esc(c.by||"the collector")+" uploads, they appear here.")}`;ed.appendChild(d);
    if(window._csOpen)d.open=!0;d.addEventListener("toggle",()=>{window._csOpen=d.open})}}
  return x}})();
/* Designers: each designer gets 📂 Open with products by category; the long per-designer lists go away */
(function(){const d0=adminDesigners;adminDesigners=function(){const x=d0.apply(this,arguments);try{desOpenUI()}catch(e){console.warn(e)}return x}})();
function desOpenUI(){const t=$("#atab");if(!t)return;
  t.querySelectorAll(".acard").forEach(c=>{const h=c.querySelector(":scope>h3");if(h&&c.querySelector(":scope>.alist")&&/'s Collection \(\d+\)$/.test(h.textContent.trim()))c.remove()});
  t.querySelectorAll(".arow").forEach(r=>{const rm=r.querySelector("button[onclick^=\"removeDesigner\"]");if(!rm)return;const em=(rm.getAttribute("onclick").match(/removeDesigner\('(.+?)'\)/)||[])[1];if(!em)return;
    const acts=r.querySelector(".acts"),b=document.createElement("button");b.className="sbtn";b.textContent=DOPEN===em?"Close":"📂 Open";b.onclick=()=>{DOPEN=DOPEN===em?"":em;adminDesigners()};acts.insertBefore(b,acts.firstChild);
    if(DOPEN===em){const L=PRODUCTS.filter(p=>p.collection==="designer"&&!p.custom&&emOf(p)===em),pn=document.createElement("div");pn.className="cedit";pn.style.margin="0 0 12px";
      pn.innerHTML=`<div class="ptitle">${esc(dName(em))}'s products (${L.length})</div>${prodsByCat(L,"No products yet.")}`;r.after(pn)}})}
