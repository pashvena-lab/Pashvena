/* Promo posters (banners) at the top of the home page, managed in /admin → Banners */
async function bnrGetDoc(id){
  if(typeof FIREBASE_CONFIG!=="undefined"&&FIREBASE_CONFIG){try{return await restGet("settings/"+id)}catch(e){}}
  if(Backend.live){try{const{fs:e,db:t}=Backend.fb,a=await e.getDoc(e.doc(t,"settings",id));return a.exists()?a.data():null}catch(e){return null}}
  return (demo.col("settings")??[]).find(e=>e.id===id)||null}
let BANNERS=[],BNR_I=0,BNR_T=null;
/* Built-in posters, shown until the first poster is saved in /admin → Banners */
const DEFAULT_BANNERS=[{id:"d1",title:"New arrival: Embroidered 3-piece suit, ₹12,999",link:"cat:Suit",img:"/img/banners/new-arrival-suit.webp?v=3"},{id:"d2",title:"Your design. Pashvena craft. Design your own",link:"custom",img:"/img/banners/design-your-own.webp"},{id:"d3",title:"Made in Kashmir: suits, shawls, stoles and pherans",link:"cat:All",img:"/img/banners/made-in-kashmir.webp"}];
async function loadBanners(){
  try{const idx=await bnrGetDoc("banners");if(!idx){BANNERS=DEFAULT_BANNERS.slice();renderBanners();return}const list=((idx&&idx.list)||[]).filter(b=>b.active!==false);
    const imgs=await Promise.all(list.map(b=>bnrGetDoc("bnr_"+b.id).then(d=>d&&d.img).catch(()=>null)));
    BANNERS=list.map((b,i)=>({...b,img:imgs[i]})).filter(b=>b.img);}catch(e){console.warn("banners",e);BANNERS=[]}
  renderBanners()}
function renderBanners(){
  const h=document.getElementById("bnr");if(!h)return;
  if(!BANNERS.length){h.innerHTML="";return}
  h.innerHTML=`<div class="bnrtrack" id="bnrT" aria-roledescription="carousel" aria-label="Offers and deals">${BANNERS.map((b,i)=>`<button class="bslide ${b.link?"":"nolink"}" onclick="bnrOpen(${i})" aria-label="${esc(b.title||"Offer "+(i+1))}"><img src="${esc(b.img)}" alt="${esc(b.title||"")}" loading="${i?"lazy":"eager"}" decoding="async"></button>`).join("")}</div>`+
   (BANNERS.length>1?`<button class="barr l" onclick="bnrTo(BNR_I-1)" aria-label="Previous offer">‹</button><button class="barr r" onclick="bnrTo(BNR_I+1)" aria-label="Next offer">›</button><div class="bdots">${BANNERS.map((b,i)=>`<button class="${i?"":"on"}" onclick="bnrTo(${i})" aria-label="Offer ${i+1}"></button>`).join("")}</div>`:"");
  const t=document.getElementById("bnrT");BNR_I=0;
  t.addEventListener("scroll",()=>{const i=Math.round(t.scrollLeft/t.clientWidth);if(i!==BNR_I){BNR_I=i;h.querySelectorAll(".bdots button").forEach((d,k)=>d.classList.toggle("on",k===i))}},{passive:true});
  ["touchstart","pointerdown","mouseenter"].forEach(ev=>t.addEventListener(ev,()=>bnrAuto(false),{passive:true}));
  ["touchend","mouseleave"].forEach(ev=>t.addEventListener(ev,()=>bnrAuto(true),{passive:true}));
  bnrAuto(true)}
function bnrTo(i){const t=document.getElementById("bnrT");if(!t||!BANNERS.length)return;i=(i+BANNERS.length)%BANNERS.length;t.scrollTo({left:i*t.clientWidth,behavior:"smooth"})}
function bnrAuto(on){clearInterval(BNR_T);if(on&&BANNERS.length>1&&!matchMedia("(prefers-reduced-motion: reduce)").matches)BNR_T=setInterval(()=>{if(!document.hidden)bnrTo(BNR_I+1)},4500)}
function bnrOpen(i){const b=BANNERS[i];if(!b||!b.link)return;const[k,...r]=String(b.link).split(":"),v=r.join(":");
  if(k==="cat")return go("shop",v||"All");
  if(k==="des")return openDesigners(v);
  if(k==="custom")return openCustomRequest();
  if(k==="url"&&/^https?:\/\//.test(v))return void window.open(v,"_blank","noopener")}
(function(){const m=document.getElementById("main");if(m&&!document.getElementById("bnr")){const d=document.createElement("div");d.id="bnr";d.className="bnr";m.insertBefore(d,m.firstChild)}loadBanners()})();
