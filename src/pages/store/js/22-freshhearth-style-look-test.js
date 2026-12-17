/* FreshHearth-style look (test only): on the test copy, or with ?look=fh */
(function(){const on=/git-test/.test(location.hostname)||/[?&]look=fh/.test(location.search);if(!on)return;
  document.documentElement.classList.add("fh");
  const l=document.createElement("link");l.rel="stylesheet";l.href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=DM+Sans:wght@400;500;700;900&family=Anton&display=swap";document.head.appendChild(l);
  window.FHC={i:0,t:null};
  const PAL=[["#5b1a24","#2a0b10","#E0A030"],["#1d4a52","#0c2328","#F2C46B"],["#3b2f6b","#17112f","#F0B45C"],["#7a3b1d","#3a1608","#F6C66A"],["#234d2c","#0d2412","#E9C46A"],["#6b2846","#2d0d1c","#F2B880"]];
  window.fhList=()=>{try{return sortP(PRODUCTS.filter(isLive)).slice(0,8)}catch(e){return[]}};
  const img=p=>(typeof tryGarment==="function"&&tryGarment(p))||((p.colors||[]).flatMap(c=>c.media||[]).find(m=>m.type!=="video"&&m.url)||{}).url||"";
  window.fhRender=function(){const L=fhList();let el=document.getElementById("fhcine");if(!L.length){el&&el.remove();return}
    if(!el){const main=document.getElementById("main");el=document.createElement("section");el.id="fhcine";main.insertBefore(el,main.firstChild);
      el.insertAdjacentHTML("afterend",`<div class="fhstrip"><div class="fhstrip-in"><div><i>🧶</i><span><b>Handmade</b>by artisans in Kashmir</span></div><div><i>✨</i><span><b>Your design</b>we make it for you</span></div><div><i>🚚</i><span><b>Delivery</b>free in Srinagar</span></div><div><i>💬</i><span><b>Easy ordering</b>on WhatsApp</span></div></div></div>`);
      let x0=null;el.addEventListener("touchstart",e=>{x0=e.touches[0].clientX},{passive:!0});el.addEventListener("touchend",e=>{if(x0==null)return;const d=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(d)>45)fhGo(d<0?1:-1,!0)})}
    FHC.i=((FHC.i%L.length)+L.length)%L.length;const p=L[FHC.i],pal=PAL[FHC.i%PAL.length],pic=img(p),chips=[p.fabric,p.craft,p.size].filter(Boolean).slice(0,3);
    el.style.setProperty("--c1",pal[0]);el.style.setProperty("--c2",pal[1]);el.style.setProperty("--ac",pal[2]);
    el.innerHTML=`<div class="fhghost">${esc(String(p.cat||"PASHVENA").toUpperCase())}</div>
     <div class="fhgrid"><div class="fhcopy" key="${p.id}"><div class="fhidx">${String(FHC.i+1).padStart(2,"0")}<i></i>${esc(String(p.cat||"").toUpperCase())}${typeof isDeal==="function"&&isDeal(p)?" · ON SALE":""}</div>
       <h1 class="fhname">${esc(p.name)}</h1><div class="fhtag">Handmade in Kashmir</div>${p.desc?`<p class="fhdesc">${esc(String(p.desc).slice(0,150))}${String(p.desc).length>150?"…":""}</p>`:""}
       ${chips.length?`<div class="fhchips">${chips.map(c=>`<span>${esc(c)}</span>`).join("")}</div>`:""}
       <div class="fhprice"><small>Price</small><b>${money(priceOf(p))}</b></div>
       <div class="fhbtns">${isSoldOut(p)?`<button class="fhcta" disabled>Sold out</button>`:`<button class="fhcta" onclick="add('${p.id}',0);this.textContent='✓ Added to bag'">Add to bag</button>`}<button class="fhghostbtn" onclick="openProduct('${p.id}')">View details</button></div></div>
      <div class="fhstage" onclick="openProduct('${p.id}')">${pic?`<img src="${esc(pic)}" alt="${esc(p.name)}">`:""}</div></div>
     <button class="fharrow l" onclick="fhGo(-1,!0)" aria-label="Previous">‹</button><button class="fharrow r" onclick="fhGo(1,!0)" aria-label="Next">›</button>
     <div class="fhdots">${L.map((q,i)=>`<button class="${i===FHC.i?"on":""}" onclick="FHC.i=${i};fhRender();fhAuto()" aria-label="${esc(q.name)}">${img(q)?`<img src="${esc(img(q))}" alt="">`:""}</button>`).join("")}</div>
     <div class="fhhint">Swipe or tap to change piece</div>`};
  window.fhGo=(k,u)=>{FHC.i+=k;fhRender();u&&fhAuto()};
  window.fhAuto=()=>{clearInterval(FHC.t);FHC.t=setInterval(()=>{if(!document.hidden&&!document.querySelector(".modal.on,#pd.on"))fhGo(1)},6500)};
  const deco=()=>{const h=document.getElementById("ctitle");if(h&&!h.dataset.fh&&/all products/i.test(h.textContent)){h.dataset.fh=1}
    const t=document.querySelector("#shop .ctitle");if(t&&!document.getElementById("fhtitle")){t.insertAdjacentHTML("beforebegin",`<div id="fhtitle"><h2>THE <span>SHOP</span></h2><p>Pick your piece. Woven by hand, delivered to your door.</p></div>`)}};
  const go=()=>{try{fhRender();deco()}catch(e){console.warn(e)}};
  document.addEventListener("DOMContentLoaded",()=>{const r0=window.render;if(r0)window.render=function(){const x=r0.apply(this,arguments);go();return x};setTimeout(()=>{go();fhAuto()},900)});
})();
