/* Admin: a margin for each designer and collector */
var MARGINS=null;
async function mgLoad(){if(MARGINS)return MARGINS;const d=await ciGetDoc("margins");MARGINS=(d&&d.map)||{};return MARGINS}
function mgDefault(){return Number((SETTINGS&&SETTINGS.markup)??20)}
function marginCard(people,label){const def=mgDefault(),nm=e=>(TEAM.names||{})[e]||accLogin(e);
  return `<div class="acard" id="mgcard"><h3>💰 Your margin on each ${label}</h3><p class="hint" style="font-size:13px;color:var(--muted);margin:-2px 0 8px">They enter their own price. The website adds your margin on top. Leave empty to use the default <b>${def}%</b> (⚙️ Settings). Saving also updates the website price of their existing products.</p>
  ${people.length?people.map(e=>{const v=MARGINS&&MARGINS[e]!=null&&MARGINS[e]!==""?MARGINS[e]:"",n=PRODUCTS.filter(p=>emOf(p)===e&&DCOST[p.id]).length;return `<div class="crow"><div class="cm"><b>${esc(nm(e))}</b><br><small>${n} product${n===1?"":"s"} · now ${v===""?def+"% (default)":v+"%"}</small></div>
    <div class="ca"><input type="number" min="0" max="500" step="1" inputmode="numeric" value="${esc(v)}" placeholder="${def}" id="mg_${esc(slugK(e))}" style="width:80px;border:1px solid var(--line);border-radius:6px;padding:8px;font:inherit"> %<button class="sbtn" style="background:var(--maroon);color:#fff;border-color:var(--maroon)" onclick="mgSave('${esc(e)}')">Save</button></div></div>`}).join(""):'<p class="note" style="text-align:left">Nobody yet.</p>'}</div>`}
async function mgSave(e){const inp=document.getElementById("mg_"+slugK(e)),raw=inp?inp.value.trim():"",v=raw===""?"":Number(raw);if(v!==""&&(!isFinite(v)||v<0)){toast("Enter a number like 15");return}
  try{await mgLoad();const m={...MARGINS};v===""?delete m[e]:m[e]=v;await Backend.put("settings","margins",{map:m,updated:Date.now()});MARGINS=m;
    const pct=v===""?mgDefault():v,L=PRODUCTS.filter(p=>emOf(p)===e&&DCOST[p.id]);let n=0;
    for(const p of L){const dc=DCOST[p.id],up=x=>Math.round(Number(x)*(1+pct/100)),price=up(dc.cost),cols=(p.colors||[]).map((c,i)=>({...c,price:dc.colours&&dc.colours[i]?up(dc.colours[i]):c.price}));
      if(price!==p.price||JSON.stringify(cols)!==JSON.stringify(p.colors)){await Backend.saveProduct({...p,price,colors:cols});await Backend.put("dcost",p.id,{...dc,markup:pct});DCOST[p.id]={...dc,markup:pct};n++}}
    if(n)await loadProducts();toast(`✓ Margin ${pct}% saved${n?` · ${n} product price${n>1?"s":""} updated`:""}`,4e3)}catch(err){toast("Couldn't save: "+(err.message||err.code))}renderAdmin()}
(function(){const a0=adminCollections;adminCollections=async function(){await mgLoad().catch(()=>{});const x=await a0.apply(this,arguments);try{const t=document.querySelector(".collv2");if(t){const ppl=[...new Set(COLLS.flatMap(c=>c.owners||[]))].filter(e=>(TEAM.emails||[]).includes(e));t.insertAdjacentHTML("beforeend",marginCard(ppl,"collector"))}}catch(e){console.warn(e)}return x}})();
(function(){const d0=adminDesigners;adminDesigners=function(){const x=d0.apply(this,arguments);const put=()=>{try{const t=$("#atab");if(!t||adminTab!=="designers")return;document.getElementById("mgcard")?.remove();const ppl=(TEAM.emails||[]).filter(e=>!isCollector(e));t.insertAdjacentHTML("beforeend",marginCard(ppl,"designer"))}catch(e){console.warn(e)}};MARGINS?put():mgLoad().then(put).catch(()=>{});return x}})();
setTimeout(()=>mgLoad().catch(()=>{}),1500);
