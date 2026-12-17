/* Shop-by-category circles under the posters (SHEIN style) */
function ccImg(list){for(const p of list){if(!isLive(p)||p.hidden)continue;const u=(typeof railImgs==="function"?railImgs(p,0):[])[0];if(u)return u}return ""}
function renderCatCircles(){
  const h=document.getElementById("catc");if(!h)return;
  if(!PRODUCTS.length){h.innerHTML="";return}
  const items=[{l:"All",em:"🛍️",k:"All",on:"go('shop','All')"}];
  if(hasDeals())items.push({l:"Hot Deals",img:ccImg(PRODUCTS.filter(isDeal)),deal:1,k:"Deals",on:"go('shop','Deals')"});
  usedCats().forEach(c=>items.push({l:c+"s",img:ccImg(PRODUCTS.filter(p=>p.cat===c)),k:c,on:`go('shop','${esc(c)}')`}));
  if(designerItems().length)items.push({l:"Designer's",img:ccImg(designerItems()),k:"Designer",on:"go('shop','Designer')"});
  if(typeof crewelItems==="function"&&crewelItems().length)items.push({l:"Crewel Work",img:ccImg(crewelItems()),k:"Crewel",on:"go('shop','Crewel')"});
  if(typeof designersList==="function"&&designersList().length)items.push({l:"Designers",em:"🎨",ik:"designers",on:"openDesigners()"});
  items.push({l:"Design your own",em:"✨",ik:"custom",on:"openCustomRequest()"});
  const CC=window.CATCFG||{}; (CC.extra||[]).forEach(x=>items.splice(items.length-1,0,{l:x.l,img:x.img||"",em:x.img?"":(x.em||"⭐"),ik:x.k,on:`ccGo('${esc(x.k)}')`}));
  for(let n=items.length-1;n>=0;n--){ if((CC.hidden||[]).includes(items[n].ik||items[n].k)) items.splice(n,1); }
  if(CC.order&&CC.order.length){ const pos=k=>{const i=CC.order.indexOf(k);return i<0?999:i}; items.sort((a,b)=>pos(a.ik||a.k)-pos(b.ik||b.k)); }
  items.forEach(i=>{const ic=(typeof CATICONS!=="undefined"&&CATICONS)?CATICONS[i.ik||i.k]:"";if(ic){i.img=ic;i.em="";i.custom=1}});
  const html=`<div class="catgrid2" role="list">${items.map(i=>`<button class="cc ${i.k&&i.k===shopCat?"on":""}" role="listitem" onclick="${i.on}"><span class="ci ${i.em?"em":""} ${i.deal?"deal":""} ${i.custom?"cu":""}">${i.em?i.em:i.img?`<img src="${esc(i.img)}" alt="" loading="lazy" decoding="async">`:"🧣"}${i.deal?'<span class="bdg">SALE</span>':""}</span><b>${esc(i.l)}</b></button>`).join("")}</div>`;
  if(h._k!==html){h._k=html;h.innerHTML=html}}
(function(){const b=document.getElementById("bnr"),m=document.getElementById("main");if(!document.getElementById("catc")&&m){const d=document.createElement("div");d.id="catc";d.className="catc";b&&b.nextSibling?m.insertBefore(d,b.nextSibling):m.insertBefore(d,m.firstChild)}
  const r0=render;render=function(){const x=r0.apply(this,arguments);try{renderCatCircles()}catch(e){console.warn(e)}return x};renderCatCircles()})();
