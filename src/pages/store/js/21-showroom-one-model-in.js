/* Showroom: one model in the centre, swipe/tap through pieces to see each one on her (uses each product's model photo) */
var SR={i:0,cat:"All"};
var SR_DEMO=/[?&]showroom=demo/.test(location.search);
function srAll(){if(SR_DEMO)PRODUCTS.forEach(p=>{if(!p.modelImg&&typeof tryGarment==="function"){const g=tryGarment(p);if(g)p.modelImg=g}});return sortP(PRODUCTS.filter(p=>isLive(p)&&p.modelImg))}
function srList(){const L=srAll();return SR.cat==="All"?L:L.filter(p=>p.cat===SR.cat)}
function srThumb(p){return (typeof tryGarment==="function"&&tryGarment(p))||p.modelImg}
function renderShowroom(){const all=srAll();let sec=document.getElementById("showroom");
  if(all.length<1){sec&&sec.remove();return}
  if(!sec){sec=document.createElement("section");sec.id="showroom";const after=document.getElementById("fsband")||document.getElementById("catc");after?after.after(sec):document.getElementById("main").prepend(sec)}
  const L=srList();if(!L.length){SR.cat="All";return renderShowroom()}SR.i=((SR.i%L.length)+L.length)%L.length;const p=L[SR.i],cats=["All",...new Set(all.map(q=>q.cat))];
  const side=k=>{const q=L[(SR.i+k+L.length*4)%L.length];return L.length>Math.abs(k)*2-1&&q!==p?`<button class="srside s${k<0?"l":"r"}${Math.abs(k)}" onclick="srGo(${k})" aria-label="${esc(q.name)}"><img src="${esc(srThumb(q))}" alt="" loading="lazy"><span>${esc(q.name)}</span><b>${money(priceOf(q))}</b></button>`:""};
  sec.innerHTML=`<div class="srstage"><div class="srword" aria-hidden="true">PASHVENA</div>
    ${cats.length>2?`<div class="srcats">${cats.map(c=>`<button class="${c===SR.cat?"on":""}" onclick="SR.cat='${esc(c)}';SR.i=0;renderShowroom()">${esc(c==="All"?"All":c+"s")}</button>`).join("")}</div>`:""}
    <div class="srrow">${side(-2)}${side(-1)}<div class="srmodel"><img src="${esc(p.modelImg)}" alt="${esc(p.name)} on a model" onclick="openProduct('${p.id}')"></div>${side(1)}${side(2)}</div>
    ${L.length>1?`<button class="srnav prev" onclick="srGo(-1)" aria-label="Previous">‹</button><button class="srnav next" onclick="srGo(1)" aria-label="Next">›</button>`:""}
    <div class="srbar"><img src="${esc(srThumb(p))}" alt=""><div class="srinfo"><b>${esc(p.name)}</b><span>${money(priceOf(p))}</span></div>
      <div class="srdots">${L.map((q,i)=>`<button class="${i===SR.i?"on":""}" onclick="SR.i=${i};renderShowroom()" aria-label="${esc(q.name)}"></button>`).join("")}</div>
      ${p.stock===0?`<button class="btn btn-line" disabled>Sold out</button>`:`<button class="btn btn-dark" onclick="add('${p.id}',0);this.textContent='✓ Added'">Add to bag</button>`}</div></div>`;
  const st=sec.querySelector(".srstage");let x0=null;st.addEventListener("touchstart",e=>{x0=e.touches[0].clientX},{passive:!0});st.addEventListener("touchend",e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>45)srGo(dx<0?1:-1)})}
function srGo(k){SR.i+=k;renderShowroom()}
(function(){const r0=render;render=function(){const x=r0.apply(this,arguments);try{renderShowroom()}catch(e){console.warn(e)}return x}})();
setTimeout(()=>{try{renderShowroom()}catch(e){}},1200);
