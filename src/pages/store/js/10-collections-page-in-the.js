/* Collections page in the menu: list of collections, tap one to see its pieces */
function renderCollSec(){const sec=document.getElementById("collsec");if(!sec)return;const L=liveColls(),on=L.length>0;
  sec.style.display=on?"block":"none";["#navColls","#mobColls"].forEach(i=>{const t=document.querySelector(i);t&&(t.style.display=on?"":"none")});if(!on){sec._k="";return}
  const html=`<div class="wrap csec"><div class="sechead"><h2>Collections</h2><p>Curated by our collectors. Tap a collection to see every piece in it.</p></div><div class="cgrid">${L.map(c=>{const ims=collCover(c),n=collItems(c).length;
    return `<button class="ccard" onclick="go('shop','C:${esc(c.id)}')"><div class="cimg">${ims[0]?`<img src="${esc(ims[0])}" alt="" loading="lazy">`:"🧺"}</div><div class="ctx"><small>Collection by</small><b>${esc(c.by||c.name)}</b><span>${esc(c.name)} · ${n} piece${n>1?"s":""}</span>${c.desc?`<p>${esc(String(c.desc).slice(0,90))}</p>`:""}</div></button>`}).join("")}</div></div>`;
  if(sec._k!==html){sec._k=html;sec.innerHTML=html}}
function openCollections(){renderCollSec();go("collsec")}
(function(){const r0=render;render=function(){const x=r0.apply(this,arguments);try{renderCollSec()}catch(e){console.warn(e)}return x}})();
